from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.user import User
from app.schemas.user import UserRead

router = APIRouter()

MOCK_USERS = [
    ("user_1", "구미 12기 김싸피"),
    ("user_2", "구미 13기 이싸피"),
    ("user_3", "구미 12기 박싸피"),
]


@router.get("/mock", response_model=list[UserRead])
def get_mock_users(db: Session = Depends(get_db)) -> list[User]:
    for user_id, nickname in MOCK_USERS:
        if not db.get(User, user_id):
            db.add(User(id=user_id, nickname=nickname))
    db.commit()
    return db.query(User).order_by(User.id).all()

