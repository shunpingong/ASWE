import uuid
from typing import Any
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, select

from app.core.security import get_password_hash, verify_password
from app.models import User, UserCreate, UserUpdate, Job, JobCreate


def create_user(*, session: Session, user_create: UserCreate) -> User:
    db_obj = User.model_validate(
        user_create, update={"hashed_password": get_password_hash(user_create.password)}
    )
    session.add(db_obj)
    session.commit()
    session.refresh(db_obj)
    return db_obj


def update_user(*, session: Session, db_user: User, user_in: UserUpdate) -> Any:
    user_data = user_in.model_dump(exclude_unset=True)
    extra_data = {}
    if "password" in user_data:
        password = user_data["password"]
        hashed_password = get_password_hash(password)
        extra_data["hashed_password"] = hashed_password
    db_user.sqlmodel_update(user_data, update=extra_data)
    session.add(db_user)
    session.commit()
    session.refresh(db_user)
    return db_user


def get_user_by_email(*, session: Session, email: str) -> User | None:
    statement = select(User).where(User.email == email)
    session_user = session.exec(statement).first()
    return session_user


def authenticate(*, session: Session, email: str, password: str) -> User | None:
    db_user = get_user_by_email(session=session, email=email)
    if not db_user:
        return None
    if not verify_password(password, db_user.hashed_password):
        return None
    return db_user


def bulk_create_jobs(*, session: Session, jobs_create: list[JobCreate]) -> dict:
    """
    Bulk insert jobs, skipping duplicates based on job_id and platform combination.
    Returns a summary of the operation.
    """
    inserted_count = 0
    skipped_count = 0
    skipped_jobs = []
    
    for job_data in jobs_create:
        try:
            # Create Job instance
            db_job = Job.model_validate(job_data)
            session.add(db_job)
            session.commit()
            inserted_count += 1
        except IntegrityError as ie:
            # Duplicate entry or other constraint violation
            session.rollback()
            skipped_count += 1
            skipped_jobs.append({
                "job_id": job_data.job_id,
                "platform": job_data.platform,
                "reason": "Duplicate job detected in database"
            })
        except Exception as e:
            session.rollback()
            skipped_count += 1
            skipped_jobs.append({
                "job_id": job_data.job_id,
                "platform": job_data.platform,
                "reason": f"Unexpected error: {str(e)}"
            })
    
    return {
        "inserted_count": inserted_count,
        "skipped_count": skipped_count,
        "total_count": len(jobs_create),
        "skipped_jobs": skipped_jobs
    }
