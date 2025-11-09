
from fastapi import APIRouter, HTTPException

from sqlmodel import select, desc

from app.api.deps import CurrentUser, SessionDep
from app.models import Job, JobBulkCreate, JobBulkResponse
from app.crud import bulk_create_jobs
from app.ai import summarize_description

router = APIRouter(prefix="/jobs",tags=["jobs"])

@router.get("/")
def get_all_jobs(*,session:SessionDep, current_user: CurrentUser, search: str | None = None):
    statement = select(Job)

    if search is not None:
        statement = statement.where(Job.job_title.like(f"%{search}%"))

    statement = statement.order_by(desc(Job.posted_at))
    jobs = session.exec(statement).all()
    return jobs

@router.get("/{job_id}")
def get_job_details(*, session: SessionDep, job_id: str, current_user: CurrentUser):
    """
    Get detailed information of a job by its ID.
    """
    job = session.get(Job, job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    return job

@router.post("/{job_id}/generate-ai-summary")
def generate_ai_summary(*, session: SessionDep, job_id: str, current_user: CurrentUser):
    """
    Generate AI summary for a job description and update the database.
    If the job already has an AI summary, return the existing one.
    """
    job = session.get(Job, job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Check if AI summary already exists
    if job.ai_summary and job.ai_summary.strip():
        return {"ai_summary": job.ai_summary, "is_new": False}
    
    # Generate new AI summary
    try:
        ai_summary = summarize_description(job.job_description)
        job.ai_summary = ai_summary
        session.add(job)
        session.commit()
        session.refresh(job)
        
        return {"ai_summary": ai_summary, "is_new": True}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate AI summary: {str(e)}")


@router.post("/bulk", response_model=JobBulkResponse)
def bulk_insert_jobs(*, session: SessionDep, jobs_data: JobBulkCreate, current_user: CurrentUser):
    """
    Bulk insert jobs. Duplicates (based on job_id and platform combination) will be skipped.
    Returns a summary of the operation including the count of inserted and skipped jobs.
    """
    if not jobs_data.jobs:
        raise HTTPException(status_code=400, detail="No jobs provided")
    
    result = bulk_create_jobs(session=session, jobs_create=jobs_data.jobs)
    
    return JobBulkResponse(
        inserted_count=result["inserted_count"],
        skipped_count=result["skipped_count"],
        total_count=result["total_count"],
        skipped_jobs=result["skipped_jobs"]
    )