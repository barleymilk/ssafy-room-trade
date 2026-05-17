from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    email: EmailStr
    nickname: str = Field(min_length=2, max_length=20)
    password: str = Field(min_length=8, max_length=64)


class UserRead(BaseModel):
    id: str
    email: EmailStr
    nickname: str

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"