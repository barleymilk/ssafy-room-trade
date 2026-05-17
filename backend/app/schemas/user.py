from pydantic import BaseModel


class UserRead(BaseModel):
    id: str
    nickname: str

    model_config = {"from_attributes": True}

