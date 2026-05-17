from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload
from fastapi.encoders import jsonable_encoder

from app.api.routes.users import get_current_user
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

class ConnectionManager:
    def __init__(self):
        # room_id를 key로, 연결된 WebSocket 리스트를 value로 가집니다.
        self.active_connections: dict[int, list[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, room_id: int):
        await websocket.accept()
        if room_id not in self.active_connections:
            self.active_connections[room_id] = []
        self.active_connections[room_id].append(websocket)

    def disconnect(self, websocket: WebSocket, room_id: int):
        if room_id in self.active_connections:
            self.active_connections[room_id].remove(websocket)
            if not self.active_connections[room_id]:
                del self.active_connections[room_id]

    async def broadcast_to_room(self, room_id: int, message: dict):
        if room_id in self.active_connections:
            for connection in self.active_connections[room_id]:
                await connection.send_json(message)

manager = ConnectionManager()

@router.post("", response_model=ChatRoomRead)
def create_chat_room(
    payload: ChatRoomCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ChatRoom:
    post = db.get(Post, payload.post_id)
    if not post:
        raise HTTPException(status_code=404, detail="게시글을 찾을 수 없습니다.")
    if post.author_id == current_user.id:
        raise HTTPException(status_code=400, detail="내 게시글에는 문의할 수 없습니다.")

    room = (
        db.query(ChatRoom)
        .filter(
            ChatRoom.post_id == post.id,
            ChatRoom.seller_id == post.author_id,
            ChatRoom.buyer_id == current_user.id,
        )
        .first()
    )
    if room:
        return room

    room = ChatRoom(post_id=post.id, seller_id=post.author_id, buyer_id=current_user.id)
    db.add(room)
    db.commit()
    db.refresh(room)
    return room


# 메시지 전송 로직 업데이트 (비동기 async def로 변경 및 브로드캐스트 추가)
@router.post("/{room_id}/messages", response_model=MessageRead)
async def create_message(  # await 브로드캐스트를 위해 async def로 변경
        room_id: int,
        payload: MessageCreate,
        current_user: User = Depends(get_current_user),
        db: Session = Depends(get_db),
) -> Message:
    room = db.get(ChatRoom, room_id)
    _ensure_participant(room, current_user.id)

    message = Message(chat_room_id=room_id, sender_id=current_user.id, content=payload.content.strip())
    db.add(message)
    db.commit()
    db.refresh(message)

    # 새 메시지를 해당 채팅방에 연결된 모든 클라이언트에게 실시간 전송
    # Pydantic 모델 반환값(MessageRead)과 동일한 형태의 dict로 변환하여 전송합니다.
    message_data = jsonable_encoder(message)
    await manager.broadcast_to_room(room_id, message_data)

    return message


# WebSocket 엔드포인트 추가
@router.websocket("/{room_id}/ws")
async def websocket_chat_endpoint(websocket: WebSocket, room_id: int):
    # 실제 프로덕션에서는 여기서도 토큰 검증(_ensure_participant)을 거쳐야 합니다.
    await manager.connect(websocket, room_id)
    try:
        while True:
            # 클라이언트 연결 유지를 위한 대기 상태 (클라이언트가 핑을 보내면 여기서 받음)
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket, room_id)


@router.patch("/{room_id}/messages/read")
async def mark_messages_as_read(
    room_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    room = db.get(ChatRoom, room_id)
    _ensure_participant(room, current_user.id)

    # 내가 아닌 상대방이 보낸 메시지 중 아직 안 읽은(is_read == False) 메시지 조회
    unread_messages = (
        db.query(Message)
        .filter(
            Message.chat_room_id == room_id,
            Message.sender_id != current_user.id,
            Message.is_read == False,
        )
        .all()
    )

    if not unread_messages:
        return {"message": "업데이트할 메시지가 없습니다."}

    # 전부 읽음 처리
    for msg in unread_messages:
        msg.is_read = True

    db.commit()

    # 상대방 화면에서도 실시간으로 숫자 1(또는 '읽음' 글자)이 사라지도록 웹소켓 브로드캐스트
    await manager.broadcast_to_room(
        room_id,
        {"type": "READ_RECEIPT", "reader_id": current_user.id}
    )

    return {"message": "읽음 처리 완료"}

@router.get("", response_model=list[ChatRoomListRead])
def list_chat_rooms(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[ChatRoomListRead]:
    rooms = (
        db.query(ChatRoom)
        .options(joinedload(ChatRoom.post).joinedload(Post.images), joinedload(ChatRoom.messages))
        .filter(or_(ChatRoom.seller_id == current_user.id, ChatRoom.buyer_id == current_user.id))
        .order_by(ChatRoom.updated_at.desc())
        .all()
    )

    result: list[ChatRoomListRead] = []
    for room in rooms:
        other_id = room.buyer_id if room.seller_id == current_user.id else room.seller_id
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
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Message]:
    room = db.get(ChatRoom, room_id)
    _ensure_participant(room, current_user.id)
    return db.query(Message).filter(Message.chat_room_id == room_id).order_by(Message.created_at).all()


# @router.post("/{room_id}/messages", response_model=MessageRead)
# def create_message(
#     room_id: int,
#     payload: MessageCreate,
#     current_user: User = Depends(get_current_user),
#     db: Session = Depends(get_db),
# ) -> Message:
#     room = db.get(ChatRoom, room_id)
#     _ensure_participant(room, current_user.id)
#
#     message = Message(chat_room_id=room_id, sender_id=current_user.id, content=payload.content.strip())
#     db.add(message)
#     db.commit()
#     db.refresh(message)
#     return message


def _ensure_participant(room: ChatRoom | None, user_id: str) -> None:
    if not room:
        raise HTTPException(status_code=404, detail="채팅방을 찾을 수 없습니다.")
    if user_id not in {room.seller_id, room.buyer_id}:
        raise HTTPException(status_code=403, detail="채팅방 참여자만 접근할 수 있습니다.")