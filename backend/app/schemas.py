from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.models import ProjectStatus, TimeLogStatus, UserRole


class UserBase(BaseModel):
    name: str = Field(min_length=2)
    email: EmailStr


class UserCreate(UserBase):
    password: str = Field(min_length=6)


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)


class UserPublic(UserBase):
    id: int
    role: UserRole

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    token: str
    user: UserPublic


class ProjectBase(BaseModel):
    name: str = Field(min_length=2)
    description: Optional[str] = None
    billing_rate: int = Field(gt=0)


class ProjectCreate(ProjectBase):
    status: ProjectStatus | None = None


class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2)
    description: Optional[str] = None
    billing_rate: Optional[int] = Field(default=None, gt=0)
    status: Optional[ProjectStatus] = None


class ProjectPublic(ProjectBase):
    id: int
    status: ProjectStatus
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TimeLogBase(BaseModel):
    project_id: int
    hours: float = Field(gt=0)
    notes: Optional[str] = None
    log_date: date


class TimeLogCreate(TimeLogBase):
    status: TimeLogStatus | None = None


class TimeLogUpdate(BaseModel):
    hours: Optional[float] = Field(default=None, gt=0)
    notes: Optional[str] = None
    log_date: Optional[date] = None
    status: Optional[TimeLogStatus] = None


class TimeLogStatusUpdate(BaseModel):
    status: TimeLogStatus


class TimeLogPublic(TimeLogBase):
    id: int
    status: TimeLogStatus
    created_at: datetime
    user: UserPublic

    model_config = ConfigDict(from_attributes=True)
from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.models import ProjectStatus, TimeLogStatus, UserRole


class UserBase(BaseModel):
    name: str = Field(min_length=2)
    email: EmailStr


class UserCreate(UserBase):
    password: str = Field(min_length=6)


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)


class UserPublic(UserBase):
    id: int
    role: UserRole

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    token: str
    user: UserPublic


class ProjectBase(BaseModel):
    name: str = Field(min_length=2)
    description: Optional[str] = None
    billing_rate: int = Field(gt=0)


class ProjectCreate(ProjectBase):
    status: ProjectStatus | None = None


class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2)
    description: Optional[str] = None
    billing_rate: Optional[int] = Field(default=None, gt=0)
    status: Optional[ProjectStatus] = None


class ProjectPublic(ProjectBase):
    id: int
    status: ProjectStatus
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TimeLogBase(BaseModel):
    project_id: int
    hours: float = Field(gt=0)
    notes: Optional[str] = None
    log_date: date


class TimeLogCreate(TimeLogBase):
    status: TimeLogStatus | None = None


class TimeLogUpdate(BaseModel):
    hours: Optional[float] = Field(default=None, gt=0)
    notes: Optional[str] = None
    log_date: Optional[date] = None
    status: Optional[TimeLogStatus] = None


class TimeLogStatusUpdate(BaseModel):
    status: TimeLogStatus


class TimeLogPublic(TimeLogBase):
    id: int
    status: TimeLogStatus
    created_at: datetime
    user: UserPublic

    model_config = ConfigDict(from_attributes=True)


