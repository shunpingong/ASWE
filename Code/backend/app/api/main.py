from fastapi import APIRouter

from app.api.routes import login, private, users, utils,jobs,resume, JobInteractions
from app.core.config import settings

from sqlmodel import Session
from app.core.db import engine, init_db

with Session(engine) as session:
    init_db(session)

api_router = APIRouter()
api_router.include_router(login.router)
api_router.include_router(users.router)
api_router.include_router(utils.router)
api_router.include_router(jobs.router)
api_router.include_router(resume.router)
api_router.include_router(JobInteractions.router)

if settings.ENVIRONMENT == "local":
    api_router.include_router(private.router)
