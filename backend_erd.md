# Backend ERD

SQLAlchemy 모델 기반으로 작성된 데이터베이스 ERD입니다.

## Diagram

![ERD](./erd.svg)

## 주요 관계 요약

- **USERS ↔ POSTS**: 1:N (한 유저가 여러 게시글 작성)
- **POSTS ↔ POST_IMAGES**: 1:N (게시글당 여러 이미지, cascade delete)
- **USERS ↔ CHAT_ROOMS**: 1:N 두 번 (seller, buyer 각각)
- **POSTS ↔ CHAT_ROOMS**: 1:N
  - `(post_id, seller_id, buyer_id)` 조합에 unique 제약 (`uq_chat_room_pair`)
- **CHAT_ROOMS ↔ MESSAGES**: 1:N (cascade delete)
- **USERS ↔ POSTS 다대다**를 **FAVORITES**로 풀어둠 (복합 PK, 양쪽 cascade delete)

## 설계 노트

`PostCategory`는 ROOM/ITEM/BOOK enum으로, 방·물건·책 거래를 한 테이블에서 처리하면서 ROOM 카테고리 전용 컬럼들(보증금, 월세, 위치 좌표 등)이 nullable로 들어가 있는 구조입니다.

---

<details>
<summary>📋 Mermaid 원본 코드 (수정용)</summary>

```mermaid
erDiagram
    USERS {
        string id PK
        string nickname
        string email UK
        string password
        datetime created_at
    }

    POSTS {
        int id PK
        enum category
        string title
        int price
        enum status
        string location
        text description
        string address
        string detail_address
        float latitude
        float longitude
        int distance_from_ssafy_meters
        date available_date
        int deposit
        int monthly_rent
        int maintenance_fee
        json included_options
        boolean landlord_consent_checked
        string author_id FK
        datetime created_at
        datetime updated_at
    }

    POST_IMAGES {
        int id PK
        int post_id FK
        string url
        string public_id
        int sort_order
        datetime created_at
    }

    CHAT_ROOMS {
        int id PK
        int post_id FK
        string seller_id FK
        string buyer_id FK
        datetime created_at
        datetime updated_at
    }

    MESSAGES {
        int id PK
        int chat_room_id FK
        string sender_id FK
        text content
        datetime created_at
    }

    FAVORITES {
        string user_id PK,FK
        int post_id PK,FK
        datetime created_at
    }

    USERS ||--o{ POSTS : "authors"
    USERS ||--o{ CHAT_ROOMS : "sells"
    USERS ||--o{ CHAT_ROOMS : "buys"
    USERS ||--o{ MESSAGES : "sends"
    USERS ||--o{ FAVORITES : "favorites"
    POSTS ||--o{ POST_IMAGES : "has"
    POSTS ||--o{ CHAT_ROOMS : "subject_of"
    POSTS ||--o{ FAVORITES : "favorited_in"
    CHAT_ROOMS ||--o{ MESSAGES : "contains"
```

</details>