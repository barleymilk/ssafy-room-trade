# API 명세

## 공통

Base URL:

```txt
http://localhost:3000/api
```

사용자 식별:

MVP에서는 실제 인증을 하지 않는다. 프론트는 요청마다 현재 사용자 ID를 전달한다.

권장 방식:

```txt
x-user-id: user_1
```

에러 응답:

```json
{
  "message": "에러 메시지"
}
```

## Mock Login

### GET /users/mock

더미 사용자 목록을 조회한다.

응답:

```json
[
  {
    "id": "user_1",
    "nickname": "구미 12기 김싸피"
  }
]
```

## Posts

### GET /posts

게시글 목록을 조회한다.

Query:

```txt
category=ROOM|ITEM|BOOK
status=AVAILABLE|RESERVED|DONE
```

응답:

```json
[
  {
    "id": "post_1",
    "category": "ROOM",
    "title": "진평동 원룸 인수하실 분",
    "price": 80000,
    "status": "AVAILABLE",
    "location": "구미시 진평동",
    "thumbnailUrl": "https://res.cloudinary.com/.../image/upload/...",
    "distanceFromSsafyMeters": 850,
    "author": {
      "id": "user_1",
      "nickname": "구미 12기 김싸피"
    },
    "createdAt": "2026-05-17T10:00:00.000Z"
  }
]
```

### GET /posts/:id

게시글 상세를 조회한다.

응답:

```json
{
  "id": "post_1",
  "category": "ROOM",
  "title": "진평동 원룸 인수하실 분",
  "price": 80000,
  "status": "AVAILABLE",
  "location": "구미시 진평동",
  "address": "경북 구미시 진평동 ...",
  "detailAddress": "302호",
  "description": "책상, 의자, 전자레인지 포함입니다.",
  "images": [
    {
      "id": "image_1",
      "url": "https://res.cloudinary.com/.../image/upload/...",
      "sortOrder": 0
    }
  ],
  "latitude": 36.0,
  "longitude": 128.0,
  "distanceFromSsafyMeters": 850,
  "availableDate": "2026-06-20",
  "deposit": 3000000,
  "monthlyRent": 350000,
  "maintenanceFee": 50000,
  "includedOptions": ["책상", "의자", "전자레인지"],
  "landlordConsentChecked": true,
  "author": {
    "id": "user_1",
    "nickname": "구미 12기 김싸피"
  },
  "createdAt": "2026-05-17T10:00:00.000Z"
}
```

### POST /posts

게시글을 등록한다.

권장 구현:

- `multipart/form-data`로 텍스트 필드와 이미지 파일을 함께 받는다.
- 이미지를 먼저 업로드하는 별도 API를 만들 경우 `imageUrls` 배열을 JSON으로 받는다.

Form fields:

```txt
category=ROOM
title=진평동 원룸 인수하실 분
price=80000
location=구미시 진평동
address=경북 구미시 진평동 ...
detailAddress=302호
description=책상, 의자, 전자레인지 포함입니다.
availableDate=2026-06-20
deposit=3000000
monthlyRent=350000
maintenanceFee=50000
includedOptions=["책상","의자","전자레인지"]
landlordConsentChecked=true
images=<file[]>
```

응답:

```json
{
  "id": "post_1"
}
```

검증:

- 제목 필수
- 카테고리 필수
- 가격은 0 이상
- 이미지 최대 3장
- 원룸 카테고리는 address 필수
- 원룸 카테고리는 landlordConsentChecked가 true여야 등록 가능

### PATCH /posts/:id/status

거래 상태를 변경한다.

작성자만 변경할 수 있다.

요청:

```json
{
  "status": "RESERVED"
}
```

응답:

```json
{
  "id": "post_1",
  "status": "RESERVED"
}
```

## Uploads

별도 이미지 업로드 API는 MVP에서 만들지 않는다.

이미지는 `POST /posts`의 `multipart/form-data` 요청에 포함하고, 백엔드가 Cloudinary에 업로드한 뒤 `post_images.url`, `post_images.public_id`를 저장한다.

## Geocode

### GET /geocode

주소를 좌표로 변환하고 SSAFY 구미 교육장까지 직선 거리를 계산한다.

Query:

```txt
address=경북 구미시 진평동 ...
```

응답:

```json
{
  "address": "경북 구미시 진평동 ...",
  "latitude": 36.0,
  "longitude": 128.0,
  "distanceFromSsafyMeters": 850
}
```

실패 응답:

```json
{
  "message": "주소를 찾을 수 없습니다."
}
```

구현 메모:

- Kakao 또는 Naver Geocoding API 키는 서버 환경 변수로 관리한다.
- 프론트에 API 키를 노출하지 않는다.
- SSAFY 구미 교육장 좌표는 환경 변수로 관리한다.

## Chat Rooms

### POST /chatrooms

게시글 기준 1:1 채팅방을 생성하거나 기존 방을 반환한다.

요청:

```json
{
  "postId": "post_1"
}
```

응답:

```json
{
  "id": "chat_1",
  "postId": "post_1",
  "sellerId": "user_1",
  "buyerId": "user_2"
}
```

검증:

- 작성자는 자기 게시글에 문의할 수 없다.
- 같은 postId, sellerId, buyerId 조합은 하나만 존재한다.

### GET /chatrooms

현재 사용자가 참여한 채팅방 목록을 조회한다.

응답:

```json
[
  {
    "id": "chat_1",
    "post": {
      "id": "post_1",
      "title": "진평동 원룸 인수하실 분",
      "thumbnailUrl": "https://res.cloudinary.com/.../image/upload/...",
      "status": "AVAILABLE"
    },
    "otherUser": {
      "id": "user_1",
      "nickname": "구미 12기 김싸피"
    },
    "lastMessage": {
      "content": "아직 인수 가능한가요?",
      "createdAt": "2026-05-17T10:31:00.000Z"
    }
  }
]
```

### GET /chatrooms/:id/messages

채팅방 메시지를 조회한다.

응답:

```json
[
  {
    "id": "msg_1",
    "chatRoomId": "chat_1",
    "senderId": "user_2",
    "content": "아직 인수 가능한가요?",
    "createdAt": "2026-05-17T10:31:00.000Z"
  }
]
```

### POST /chatrooms/:id/messages

메시지를 전송한다.

요청:

```json
{
  "content": "아직 인수 가능한가요?"
}
```

응답:

```json
{
  "id": "msg_1",
  "chatRoomId": "chat_1",
  "senderId": "user_2",
  "content": "아직 인수 가능한가요?",
  "createdAt": "2026-05-17T10:31:00.000Z"
}
```
