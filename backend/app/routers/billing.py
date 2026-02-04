from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.deps import get_current_user, get_db
from app.models import Project, TimeLog


router = APIRouter(tags=["billing"])

_cache: dict[int, tuple[datetime, dict]] = {}


@router.get("/projects/{project_id}/billing-summary")
def billing_summary(
    project_id: int,
    db: Session = Depends(get_db),
    _user=Depends(get_current_user),
):
    cached = _cache.get(project_id)
    if cached and cached[0] > datetime.utcnow():
        return cached[1]

    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    logs = (
        db.query(TimeLog)
        .options(joinedload(TimeLog.user))
        .filter(TimeLog.project_id == project_id)
        .all()
    )
    total_hours = sum(log.hours for log in logs)
    total_amount = total_hours * project.billing_rate

    by_user: dict[int, dict] = {}
    by_date: dict[str, float] = {}
    for log in logs:
        entry = by_user.get(log.user_id, {"name": log.user.name, "hours": 0})
        entry["hours"] += log.hours
        by_user[log.user_id] = entry
        date_key = log.log_date.isoformat()
        by_date[date_key] = by_date.get(date_key, 0) + log.hours

    payload = {
        "total_hours": total_hours,
        "total_amount": total_amount,
        "hours_by_user": [
            {"user_id": user_id, "name": entry["name"], "hours": entry["hours"]}
            for user_id, entry in by_user.items()
        ],
        "hours_by_date": [
            {"date": date_key, "hours": hours} for date_key, hours in by_date.items()
        ],
    }

    _cache[project_id] = (datetime.utcnow() + timedelta(seconds=30), payload)
    return payload
