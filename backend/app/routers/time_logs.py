from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app import schemas
from app.deps import get_current_user, get_db
from app.models import Project, ProjectStatus, TimeLog, TimeLogStatus, User, UserRole


router = APIRouter(prefix="/time-logs", tags=["time-logs"])


def _can_access_log(user: User, log: TimeLog) -> bool:
    return user.role == UserRole.ADMIN or log.user_id == user.id


def _validate_daily_hours(
    db: Session, user_id: int, log_date, hours: float, ignore_log_id: int | None = None
) -> bool:
    query = db.query(func.coalesce(func.sum(TimeLog.hours), 0)).filter(
        TimeLog.user_id == user_id, TimeLog.log_date == log_date
    )
    if ignore_log_id:
        query = query.filter(TimeLog.id != ignore_log_id)
    total = query.scalar() or 0
    return total + hours <= 12


@router.get("", response_model=list[schemas.TimeLogPublic])
def list_logs(
    project_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(TimeLog).options(joinedload(TimeLog.user))
    if current_user.role != UserRole.ADMIN:
        query = query.filter(TimeLog.user_id == current_user.id)
    if project_id:
        query = query.filter(TimeLog.project_id == project_id)
    return query.order_by(TimeLog.created_at.desc()).all()


@router.post("", response_model=schemas.TimeLogPublic, status_code=status.HTTP_201_CREATED)
def create_log(
    payload: schemas.TimeLogCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    project = db.get(Project, payload.project_id)
    if not project or project.status == ProjectStatus.ARCHIVED:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    if not _validate_daily_hours(db, current_user.id, payload.log_date, payload.hours):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Total hours per day cannot exceed 12",
        )

    log = TimeLog(
        project_id=payload.project_id,
        user_id=current_user.id,
        hours=payload.hours,
        notes=payload.notes,
        log_date=payload.log_date,
        status=payload.status or TimeLogStatus.TODO,
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return (
        db.query(TimeLog)
        .options(joinedload(TimeLog.user))
        .filter(TimeLog.id == log.id)
        .first()
    )


@router.patch("/{log_id}", response_model=schemas.TimeLogPublic)
def update_log(
    log_id: int,
    payload: schemas.TimeLogUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    log = db.get(TimeLog, log_id)
    if not log:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Log not found")
    if not _can_access_log(current_user, log):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden")

    new_date = payload.log_date or log.log_date
    new_hours = payload.hours if payload.hours is not None else log.hours
    if not _validate_daily_hours(db, log.user_id, new_date, new_hours, ignore_log_id=log.id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Total hours per day cannot exceed 12",
        )

    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(log, key, value)
    db.commit()
    db.refresh(log)
    return (
        db.query(TimeLog)
        .options(joinedload(TimeLog.user))
        .filter(TimeLog.id == log.id)
        .first()
    )


@router.patch("/{log_id}/status", response_model=schemas.TimeLogPublic)
def update_log_status(
    log_id: int,
    payload: schemas.TimeLogStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    log = db.get(TimeLog, log_id)
    if not log:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Log not found")
    if not _can_access_log(current_user, log):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden")
    log.status = payload.status
    db.commit()
    db.refresh(log)
    return (
        db.query(TimeLog)
        .options(joinedload(TimeLog.user))
        .filter(TimeLog.id == log.id)
        .first()
    )


@router.delete("/{log_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_log(
    log_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    log = db.get(TimeLog, log_id)
    if not log:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Log not found")
    if not _can_access_log(current_user, log):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden")
    db.delete(log)
    db.commit()
    return None
