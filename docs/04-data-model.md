# 데이터 모델

## Enum

### PostCategory

```txt
ROOM
ITEM
BOOK
```

### PostStatus

```txt
AVAILABLE
RESERVED
DONE
```

## User

더미 로그인용 사용자다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| id | string | 사용자 ID |
| nickname | string | 표시 이름 |
| createdAt | datetime | 생성일 |

예시:

```json
{
  "id": "user_1",
  "nickname": "구미 12기 김싸피",
  "createdAt": "2026-05-17T10:00:00.000Z"
}
```

## Post

게시글 본문이다. 원룸, 생활물품, 교재를 모두 하나의 테이블로 관리한다.

| 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| id | string | yes | 게시글 ID |
| category | enum | yes | ROOM, ITEM, BOOK |
| title | string | yes | 제목 |
| price | integer | yes | 양도 가격, 무료는 0 |
| status | enum | yes | AVAILABLE, RESERVED, DONE |
| location | string | yes | 목록에 표시할 위치 |
| description | text | yes | 설명 |
| authorId | string | yes | 작성자 ID |
| address | string | ROOM only | 지도 API에 사용할 주소 |
| detailAddress | string | no | 상세 주소 |
| latitude | float | ROOM only | 위도 |
| longitude | float | ROOM only | 경도 |
| distanceFromSsafyMeters | integer | ROOM only | SSAFY 구미 교육장까지 직선 거리 |
| availableDate | date | ROOM only | 입주 가능일 |
| deposit | integer | ROOM only | 보증금 |
| monthlyRent | integer | ROOM only | 월세 |
| maintenanceFee | integer | ROOM only | 관리비 |
| includedOptions | string[] | ROOM only | 포함 옵션 |
| landlordConsentChecked | boolean | ROOM only | 집주인/관리자 확인 체크 여부 |
| createdAt | datetime | yes | 생성일 |
| updatedAt | datetime | yes | 수정일 |

원룸 게시글 검증:

- `category`가 `ROOM`이면 `address`, `latitude`, `longitude`, `distanceFromSsafyMeters`가 있어야 한다.
- `category`가 `ROOM`이면 `landlordConsentChecked`가 true여야 한다.

## PostImage

게시글 이미지다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| id | string | 이미지 ID |
| postId | string | 게시글 ID |
| url | string | Cloudinary secure URL |
| publicId | string | Cloudinary public_id |
| sortOrder | integer | 표시 순서 |
| createdAt | datetime | 생성일 |

정책:

- 게시글당 최대 3개
- `sortOrder = 0` 이미지를 대표 이미지로 사용한다.

## ChatRoom

게시글 기준 1:1 채팅방이다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| id | string | 채팅방 ID |
| postId | string | 게시글 ID |
| sellerId | string | 게시글 작성자 ID |
| buyerId | string | 문의자 ID |
| createdAt | datetime | 생성일 |
| updatedAt | datetime | 수정일 |

제약:

- `(postId, sellerId, buyerId)`는 유니크해야 한다.
- 작성자가 자기 게시글에 채팅방을 만들 수 없다.

## Message

채팅 메시지다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| id | string | 메시지 ID |
| chatRoomId | string | 채팅방 ID |
| senderId | string | 보낸 사용자 ID |
| content | text | 메시지 내용 |
| createdAt | datetime | 생성일 |

검증:

- senderId는 해당 채팅방의 sellerId 또는 buyerId여야 한다.
- content는 빈 문자열이면 안 된다.
- MVP에서는 이미지 메시지, 읽음 처리, 삭제 기능을 구현하지 않는다.

## 구현 위치

현재 루트 프로젝트의 SQLAlchemy 모델은 아래 파일에 있다.

- `backend/app/models/user.py`
- `backend/app/models/post.py`
- `backend/app/models/chat.py`

마이그레이션 도구는 Alembic을 사용한다.
