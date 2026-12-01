
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import select, func

from app.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from pydantic import BaseModel, ConfigDict


router = APIRouter(prefix="/users", tags=["Users"])


class UserSearchResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    email: str


@router.get("/search", response_model=list[UserSearchResponse])
def search_users(
    q: str = Query(..., min_length=2, max_length=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    search_term = q.strip().lower()

    statement = (
        select(User)
        .where(
            User.is_active.is_(True),
            User.id != current_user.id,
            func.lower(User.email).contains(search_term)
            | func.lower(User.full_name).contains(search_term),
        )
        .order_by(User.full_name.asc())
        .limit(20)
    )

    users = db.scalars(statement).all()

    return [
        {
            "id": str(user.id),
            "name": user.full_name,
            "email": user.email,
        }
        for user in users
    ]
