from datetime import datetime

from pydantic import BaseModel, Field

from app.models.post import PostStatus
from app.schemas.user import UserRead


class ChatRoomCreate(BaseModel):
    post_id: int


class ChatRoomRead(BaseModel):
    id: int
    post_id: int
    seller_id: str
    buyer_id: str

    model_config = {"from_attributes": True}


class ChatPostSummary(BaseModel):
    id: int
    title: str
    thumbnail_url: str | None = None
    status: PostStatus


class LastMessage(BaseModel):
    content: str
    created_at: datetime


class ChatRoomListRead(BaseModel):
    id: int
    post: ChatPostSummary
    other_user: UserRead
    last_message: LastMessage | None


class MessageCreate(BaseModel):
    content: str = Field(min_length=1, max_length=1000)


class MessageRead(BaseModel):
    id: int
    chat_room_id: int
    sender_id: str
    content: str
    created_at: datetime
    is_read: bool
    model_config = {"from_attributes": True}

