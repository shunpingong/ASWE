import uuid
from datetime import datetime
from zoneinfo import ZoneInfo
from pydantic import EmailStr, field_validator
from sqlmodel import Field, SQLModel, UniqueConstraint
from sqlalchemy.dialects.postgresql import JSONB

# Shared properties
class UserBase(SQLModel):
    email: EmailStr = Field(unique=True, index=True, max_length=255)
    is_active: bool = True
    is_superuser: bool = False
    full_name: str | None = Field(default=None, max_length=255)
    profession: str| None = Field(default=None, max_length=255)


# Properties to receive via API on creation
class UserCreate(UserBase):
    password: str = Field(min_length=8, max_length=40)


class UserRegister(SQLModel):
    email: EmailStr = Field(max_length=255)
    password: str = Field(min_length=8, max_length=40)
    full_name: str | None = Field(default=None, max_length=255)


# Properties to receive via API on update, all are optional
class UserUpdate(UserBase):
    email: EmailStr | None = Field(default=None, max_length=255)  # type: ignore
    password: str | None = Field(default=None, min_length=8, max_length=40)


class UserUpdateMe(SQLModel):
    full_name: str | None = Field(default=None, max_length=255)
    email: EmailStr | None = Field(default=None, max_length=255)


class UpdatePassword(SQLModel):
    current_password: str = Field(min_length=8, max_length=40)
    new_password: str = Field(min_length=8, max_length=40)


# Database model, database table inferred from class name
class User(UserBase, table=True):
    user_id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    hashed_password: str


# Properties to return via API, id is always required
class UserPublic(UserBase):
    user_id: uuid.UUID


class UsersPublic(SQLModel):
    data: list[UserPublic]
    count: int


# Generic message
class Message(SQLModel):
    message: str


# JSON payload containing access token
class Token(SQLModel):
    access_token: str
    token_type: str = "bearer"


# Contents of JWT token
class TokenPayload(SQLModel):
    sub: str | None = None


class NewPassword(SQLModel):
    token: str
    new_password: str = Field(min_length=8, max_length=40)

################################################################ Jobs Models ################################################################
class Job(SQLModel, table=True):
    __table_args__ = (UniqueConstraint("job_id", "platform", name="uix_job_platform"),)

    job_id: str = Field(primary_key=True)  # website job_id
    job_title: str = Field(max_length=255)
    company_name: str = Field(max_length=255)
    job_link: str = Field(max_length=255)
    job_location: str = Field(max_length=255)
    job_salary: str | None = Field(default=None, max_length=255)
    job_category: str | None = Field(default=None, max_length=255)
    job_type: str | None = Field(default=None, max_length=255)
    job_description: str 
    ai_summary: str 
    posted_at: datetime | None = Field(default=None)
    platform : str

# Pydantic models for Job API
class JobCreate(SQLModel):
    job_id: str
    job_title: str = Field(max_length=255)
    company_name: str = Field(max_length=255)
    job_link: str = Field(max_length=255)
    job_location: str = Field(max_length=255)
    job_salary: str | None = Field(default=None, max_length=255)
    job_category: str | None = Field(default=None, max_length=255)
    job_type: str | None = Field(default=None, max_length=255)
    job_description: str
    ai_summary: str 
    posted_at: datetime | None = Field(default=None)
    platform: str

    @field_validator("platform", mode="before")
    def normalize_platform(cls, v):
        # convert lowercase input to PascalCase manually
        platform_map = {
            "mycareersfuture": "MyCareersFuture",
            "linkedin": "Linkedin",
            "indeed": "Indeed",
            "glassdoor": "Glassdoor",
            "jobstreet": "Jobstreet"
        }
        if isinstance(v, str):
            return platform_map.get(v.lower(), v)
        return v

class JobBulkCreate(SQLModel):
    jobs: list[JobCreate]

class JobBulkResponse(SQLModel):
    inserted_count: int
    skipped_count: int
    total_count: int
    skipped_jobs: list[dict] = []


################################################################ Resume Models ################################################################
class Resume(SQLModel,  table=True):
    user_id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True, foreign_key="user.user_id", nullable=False, ondelete="CASCADE")
    resume_fields: dict = Field(sa_type=JSONB, nullable=False)


################################################################ Saved/Applied Models ################################################################
class JobInteractions(SQLModel, table= True):
    user_id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True, foreign_key="user.user_id", nullable=False, ondelete="CASCADE")
    job_id: str = Field(default_factory=str, primary_key=True, foreign_key="job.job_id", nullable=False, ondelete="CASCADE")
    saved: bool = Field(default=False)
    applied: bool = Field(default=False)
    last_modified: datetime = Field(
        default_factory=lambda:  datetime.now(ZoneInfo("UTC"))
    )