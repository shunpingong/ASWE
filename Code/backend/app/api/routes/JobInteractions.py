from fastapi import APIRouter, HTTPException, Response
from sqlmodel import select
from datetime import datetime
from zoneinfo import ZoneInfo
from app.api.deps import CurrentUser, SessionDep
from app.models import (
    JobInteractions, Job
)

router = APIRouter(tags=["Job Interactions"], prefix="/jobinteractions")

def format_to_singapore_time(utc_datetime):
    """Convert UTC datetime to Singapore time and format as 'YYYY-MM-DD HH:MM:SS' """
    # Convert UTC datetime to Singapore timezone
    singapore_tz = ZoneInfo("Asia/Singapore")
    singapore_datetime = utc_datetime.replace(tzinfo=ZoneInfo("UTC")).astimezone(singapore_tz)
    formatted_output = singapore_datetime.strftime('%Y-%m-%d %H:%M:%S')
    return formatted_output

@router.get("/")
def get_interactions(*, session: SessionDep, current_user: CurrentUser):
    statement = select(JobInteractions, Job).join(
        Job, JobInteractions.job_id == Job.job_id
    ).where(JobInteractions.user_id == current_user.user_id).order_by(JobInteractions.last_modified.desc())
    
    results = session.exec(statement).all()
    
    formatted_interactions = []
    for interaction, job in results:
        status = ""
        if interaction.applied and interaction.saved:
            status = "Applied" 
        elif interaction.applied:
            status = "Applied"
        elif interaction.saved:
            status = "Saved"
        
        formatted_job = {
            "job_id": job.job_id,
            "title": job.job_title,
            "company": job.company_name,
            "location": job.job_location,
            "salary": job.job_salary or "Not specified",
            "type": job.job_type or "Not specified",
            "last_modified": format_to_singapore_time(interaction.last_modified),
            "status": status,
            "saved": interaction.saved,
            "applied": interaction.applied
        }
        formatted_interactions.append(formatted_job)
    
    return formatted_interactions

@router.post("/")
def create_or_update_interaction(
    job_id: str,
    saved: bool | None = None,
    applied: bool | None = None,
    *,
    current_user: CurrentUser,
    session: SessionDep,
    response: Response
):
    # Check if Job Interaction already exists
    statement = select(JobInteractions).where(
        JobInteractions.user_id == current_user.user_id,
        JobInteractions.job_id == job_id
    )
    existing_interaction = session.exec(statement).first()
    
    if existing_interaction:
        # Update existing interaction
        if saved is not None:
            existing_interaction.saved = saved
        if applied is not None:
            existing_interaction.applied = applied
        
        # Update last_modified timestamp when the interaction is modified
        existing_interaction.last_modified = datetime.now(ZoneInfo("UTC"))
        
        # If both saved and applied are False, delete the interaction
        if not existing_interaction.saved and not existing_interaction.applied:
            session.delete(existing_interaction)
            session.commit()
            response.status_code = 204
            return {"message": "Interaction removed"}
        else:
            session.add(existing_interaction)
            session.commit()
            session.refresh(existing_interaction)
            response.status_code = 200
            return existing_interaction
    else:
        # Create new interaction if at least one flag is True
        if saved is True or applied is True:
            new_interaction = JobInteractions(
                user_id=current_user.user_id,
                job_id=job_id,
                saved=saved if saved is not None else False,
                applied=applied if applied is not None else False
            )
            session.add(new_interaction)
            session.commit()
            session.refresh(new_interaction)
            response.status_code = 201
            return new_interaction
        else:
            raise HTTPException(
                status_code=400, 
                detail="Cannot create interaction with both saved and applied as False"
            )