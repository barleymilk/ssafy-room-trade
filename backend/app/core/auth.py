<<<<<<< HEAD
from datetime import datetime, timedelta, timezone

import bcrypt
from jose import ExpiredSignatureError, JWTError, jwt
=======
from datetime import datetime, timedelta

from jose import jwt
from passlib.context import CryptContext
>>>>>>> 8946d2c18f898ee0252c0d5c2688a022c8faf331

from app.core.config import settings

SECRET_KEY = settings.secret_key

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60


class TokenExpiredError(Exception):
    """토큰이 만료된 경우. 위조와 구분하기 위한 별도 예외."""


class TokenInvalidError(Exception):
    """토큰 위조/형식 오류 등 일반적인 토큰 검증 실패."""



def hash_password(password: str) -> str:
<<<<<<< HEAD
    """비밀번호를 bcrypt로 해시한다."""
    salt = bcrypt.gensalt()
    hashed_password = bcrypt.hashpw(password.encode("utf-8"), salt)
    return hashed_password.decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    """입력 비밀번호와 DB의 해시를 비교한다."""
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
=======
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)
>>>>>>> 8946d2c18f898ee0252c0d5c2688a022c8faf331


def create_access_token(user_id: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode({"sub": user_id, "exp": expire}, SECRET_KEY, ALGORITHM)


def decode_token(token: str) -> str:
<<<<<<< HEAD
    """토큰을 디코드해 user_id(sub)를 반환한다.

    - 만료: TokenExpiredError
    - 그 외 위조/형식 오류: TokenInvalidError
    """
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except ExpiredSignatureError as e:
        raise TokenExpiredError() from e
    except JWTError as e:
        raise TokenInvalidError() from e

    user_id = payload.get("sub")
    if not user_id:
        raise TokenInvalidError()
    return user_id
=======
    payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    return payload["sub"]
>>>>>>> 8946d2c18f898ee0252c0d5c2688a022c8faf331
