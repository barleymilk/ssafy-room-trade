# app/routers/user.py
<<<<<<< HEAD
from fastapi import APIRouter, Depends, HTTPException
=======
from fastapi import APIRouter, Depends, Header, HTTPException, status
>>>>>>> 8946d2c18f898ee0252c0d5c2688a022c8faf331
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from typing import Annotated
from sqlalchemy.orm import Session

from app.core.auth import (
    TokenExpiredError,
    TokenInvalidError,
    create_access_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.core.database import get_db
from app.models.user import User
from app.schemas.user import TokenResponse, UserCreate, UserRead

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/users/login")
oauth2_scheme_optional = OAuth2PasswordBearer(tokenUrl="/api/users/login", auto_error=False)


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
    except TokenExpiredError:
        raise HTTPException(
            status_code=401,
            detail="세션이 만료되었습니다. 다시 로그인해 주세요.",
            headers={"WWW-Authenticate": 'Bearer error="token_expired"'},
        )
    except TokenInvalidError:
        raise HTTPException(
            status_code=401,
            detail="유효하지 않은 토큰입니다.",
            headers={"WWW-Authenticate": "Bearer"},
        )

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