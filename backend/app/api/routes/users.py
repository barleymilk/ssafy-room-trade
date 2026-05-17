# app/routers/user.py
from fastapi import APIRouter, Depends, Header, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from typing import Annotated
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import hash_password, verify_password, create_access_token, decode_token
from app.models.user import User
from app.schemas.user import UserCreate, UserRead, TokenResponse

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/users/login")
oauth2_scheme_optional = OAuth2PasswordBearer(tokenUrl="/api/users/login", auto_error=False)

MOCK_USERS = [
    ("user_1", "구미 12기 김싸피", "ssafy1@example.com"),
    ("user_2", "구미 13기 이싸피", "ssafy2@example.com"),
    ("user_3", "구미 12기 박싸피", "ssafy3@example.com"),
]
MOCK_PASSWORD = "ssafyrelay"


@router.get("/mock", response_model=list[UserRead])
def get_mock_users(db: Session = Depends(get_db)) -> list[User]:
    """MVP 더미 로그인용 계정 목록."""
    for user_id, nickname, email in MOCK_USERS:
        user = db.get(User, user_id)
        if user:
            user.nickname = nickname
            user.email = email
            user.password = hash_password(MOCK_PASSWORD)
        else:
            db.add(
                User(
                    id=user_id,
                    nickname=nickname,
                    email=email,
                    password=hash_password(MOCK_PASSWORD),
                )
            )
    db.commit()
    return db.query(User).filter(User.id.in_([item[0] for item in MOCK_USERS])).order_by(User.id).all()


# ── 회원가입 ──────────────────────────────────────────
@router.post("/register", response_model=UserRead, status_code=201)
def register(body: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == body.email).first():
        raise HTTPException(status_code=400, detail="이미 사용 중인 이메일입니다.")
    
    user = User(
        email=body.email,
        nickname=body.nickname,
        password=hash_password(body.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

# ── 로그인 ────────────────────────────────────────────
@router.post("/login", response_model=TokenResponse)
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form.username).first()
    if not user or not verify_password(form.password, user.password):
        raise HTTPException(status_code=401, detail="이메일 또는 비밀번호가 틀렸습니다.")
    
    return {"access_token": create_access_token(user.id)}

# ── 현재 유저 조회 (인증 필요) ─────────────────────────
def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    try:
        user_id = decode_token(token)
    except Exception:
        raise HTTPException(status_code=401, detail="유효하지 않은 토큰입니다.")
    
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="유저를 찾을 수 없습니다.")
    return user

@router.get("/me", response_model=UserRead)
def get_me(
    x_user_id: str | None = Header(default=None),
    token: Annotated[str | None, Depends(oauth2_scheme_optional)] = None,
    db: Session = Depends(get_db),
) -> User:
    """JWT 또는 x-user-id 헤더로 현재 사용자 조회."""
    if token:
        try:
            user_id = decode_token(token)
            user = db.get(User, user_id)
            if user:
                return user
        except Exception:
            pass

    if x_user_id:
        user = db.get(User, x_user_id)
        if user:
            return user

    raise HTTPException(status_code=401, detail="인증이 필요합니다.")