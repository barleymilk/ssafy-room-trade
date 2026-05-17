from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.api.routes.posts import require_user
from app.core.database import get_db
from app.models.chat import ChatRoom, Message
from app.models.post import Post
from app.models.user import User
from app.schemas.chat import (
    ChatPostSummary,
    ChatRoomCreate,
    ChatRoomListRead,
    ChatRoomRead,
    LastMessage,
    MessageCreate,
    MessageRead,
)

router = APIRouter()


@router.post("", response_model=ChatRoomRead)
def create_chat_room(
    payload: ChatRoomCreate,
    x_user_id: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> ChatRoom:
    user = require_user(db, x_user_id)
    post = db.get(Post, payload.post_id)
    if not post:
        raise HTTPException(status_code=404, detail="게시글을 찾을 수 없습니다.")
    if post.author_id == user.id:
        raise HTTPException(status_code=400, detail="내 게시글에는 문의할 수 없습니다.")

    room = (
        db.query(ChatRoom)
        .filter(
            ChatRoom.post_id == post.id,
            ChatRoom.seller_id == post.author_id,
            ChatRoom.buyer_id == user.id,
        )
        .first()
    )
    if room:
        return room

    room = ChatRoom(post_id=post.id, seller_id=post.author_id, buyer_id=user.id)
    db.add(room)
    db.commit()
    db.refresh(room)
    return room


@router.get("", response_model=list[ChatRoomListRead])
def list_chat_rooms(
    x_user_id: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> list[ChatRoomListRead]:
    user = require_user(db, x_user_id)
    rooms = (
        db.query(ChatRoom)
        .options(joinedload(ChatRoom.post).joinedload(Post.images), joinedload(ChatRoom.messages))
        .filter(or_(ChatRoom.seller_id == user.id, ChatRoom.buyer_id == user.id))
        .order_by(ChatRoom.updated_at.desc())
        .all()
    )

    result: list[ChatRoomListRead] = []
    for room in rooms:
        other_id = room.buyer_id if room.seller_id == user.id else room.seller_id
        other_user = db.get(User, other_id)
        last = room.messages[-1] if room.messages else None
        result.append(
            ChatRoomListRead(
                id=room.id,
                post=ChatPostSummary(
                    id=room.post.id,
                    title=room.post.title,
                    thumbnail_url=room.post.images[0].url if room.post.images else None,
                    status=room.post.status,
                ),
                other_user=other_user,
                last_message=LastMessage(content=last.content, created_at=last.created_at) if last else None,
            )
        )
    return result


@router.get("/{room_id}/messages", response_model=list[MessageRead])
def list_messages(
    room_id: int,
    x_user_id: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> list[Message]:
    user = require_user(db, x_user_id)
    room = db.get(ChatRoom, room_id)
    _ensure_participant(room, user.id)
    return db.query(Message).filter(Message.chat_room_id == room_id).order_by(Message.created_at).all()


@router.post("/{room_id}/messages", response_model=MessageRead)
def create_message(
    room_id: int,
    payload: MessageCreate,
    x_user_id: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> Message:
    user = require_user(db, x_user_id)
    room = db.get(ChatRoom, room_id)
    _ensure_participant(room, user.id)

    message = Message(chat_room_id=room_id, sender_id=user.id, content=payload.content.strip())
    db.add(message)
    db.commit()
    db.refresh(message)
    return message


def _ensure_participant(room: ChatRoom | None, user_id: str) -> None:
    if not room:
        raise HTTPException(status_code=404, detail="채팅방을 찾을 수 없습니다.")
    if user_id not in {room.seller_id, room.buyer_id}:
        raise HTTPException(status_code=403, detail="채팅방 참여자만 접근할 수 있습니다.")

