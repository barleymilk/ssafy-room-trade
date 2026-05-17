"""
들락날룸 시연용 더미 데이터 시드 (15기 구미 땡땡떙).

DB 전체 초기화 후 시연 데이터만 넣기:
  docker compose down -v
  docker compose up -d
  docker compose exec backend alembic stamp head   # upgrade head 아님 (create_all과 충돌 방지)
  docker compose exec backend python -m app.scripts.seed_demo

시연 데이터만 교체:
  docker compose exec backend python -m app.scripts.seed_demo --reset
"""

from __future__ import annotations

import argparse
import sys
from datetime import date, datetime, timedelta, timezone

from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.auth import hash_password
from app.core.config import settings
from app.core.database import SessionLocal
from app.models.chat import ChatRoom, Message
from app.models.favorite import Favorite
from app.models.post import Post, PostCategory, PostImage, PostStatus
from app.models.user import User
from app.services.distance import calculate_distance_meters

DEMO_DOMAIN = "@15gumi.taengtaengtaeng.kr"
LEGACY_DEMO_DOMAINS = ("@demo.deurakroom.kr",)
DEMO_PASSWORD = "demo1234"
MAIN_EMAIL = f"taeng{DEMO_DOMAIN}"

KST = timezone(timedelta(hours=9))

USERS = [
    {
        "id": "demo0001-0000-4000-8000-000000000001",
        "nickname": "15기 김도윤",
        "email": MAIN_EMAIL,
    },
    {
        "id": "demo0002-0000-4000-8000-000000000002",
        "nickname": "15기 이민지",
        "email": f"minji{DEMO_DOMAIN}",
    },
    {
        "id": "demo0003-0000-4000-8000-000000000003",
        "nickname": "15기 박서연",
        "email": f"seoyeon{DEMO_DOMAIN}",
    },
    {
        "id": "demo0004-0000-4000-8000-000000000004",
        "nickname": "15기 최준호",
        "email": f"junho{DEMO_DOMAIN}",
    },
    {
        "id": "demo0005-0000-4000-8000-000000000005",
        "nickname": "15기 정하은",
        "email": f"haeun{DEMO_DOMAIN}",
    },
]

LOCATIONS = {
    "jinpyeong": ("경북 구미시 진평동", 36.0986, 128.4218),
    "inui": ("경북 구미시 인의동", 36.1044, 128.4310),
    "gumi_station": ("경북 구미시 구미역 인근", 36.1195, 128.3446),
    "samsung": ("경북 구미시 삼성로", 36.1078, 128.4082),
    "campus": ("경북 구미시 형곡동 SSAFY 구미 캠퍼스 인근", 36.1070, 128.4160),
}


def _distance(lat: float, lng: float) -> int:
    return calculate_distance_meters(settings.ssafy_gumi_lat, settings.ssafy_gumi_lng, lat, lng)


def _image_url(seed: str) -> str:
    return f"https://picsum.photos/seed/taeng15-{seed}/800/600"


def _days_ago(days: int, hour: int = 12) -> datetime:
    now = datetime.now(KST)
    base = now.replace(hour=hour, minute=0, second=0, microsecond=0)
    return base - timedelta(days=days)


def reset_demo_data(db: Session) -> None:
    domains = (DEMO_DOMAIN, *LEGACY_DEMO_DOMAINS)
    demo_users = db.query(User).filter(or_(*[User.email.like(f"%{domain}") for domain in domains])).all()
    if not demo_users:
        return

    user_ids = [user.id for user in demo_users]
    post_ids = [row[0] for row in db.query(Post.id).filter(Post.author_id.in_(user_ids)).all()]

    room_ids_from_posts: list[int] = []
    if post_ids:
        room_ids_from_posts = [
            row[0] for row in db.query(ChatRoom.id).filter(ChatRoom.post_id.in_(post_ids)).all()
        ]

    room_ids_from_users = [
        row[0]
        for row in db.query(ChatRoom.id)
        .filter(or_(ChatRoom.seller_id.in_(user_ids), ChatRoom.buyer_id.in_(user_ids)))
        .all()
    ]
    room_ids = list(set(room_ids_from_posts + room_ids_from_users))

    if room_ids:
        db.query(Message).filter(Message.chat_room_id.in_(room_ids)).delete(synchronize_session=False)
        db.query(ChatRoom).filter(ChatRoom.id.in_(room_ids)).delete(synchronize_session=False)

    if post_ids:
        db.query(Favorite).filter(Favorite.post_id.in_(post_ids)).delete(synchronize_session=False)
        db.query(PostImage).filter(PostImage.post_id.in_(post_ids)).delete(synchronize_session=False)
        db.query(Post).filter(Post.id.in_(post_ids)).delete(synchronize_session=False)

    db.query(Favorite).filter(Favorite.user_id.in_(user_ids)).delete(synchronize_session=False)
    db.query(User).filter(User.id.in_(user_ids)).delete(synchronize_session=False)
    db.commit()


def seed_users(db: Session) -> dict[str, User]:
    password_hash = hash_password(DEMO_PASSWORD)
    by_email: dict[str, User] = {}

    for spec in USERS:
        user = db.get(User, spec["id"])
        if user:
            user.nickname = spec["nickname"]
            user.email = spec["email"]
            user.password = password_hash
        else:
            user = User(
                id=spec["id"],
                nickname=spec["nickname"],
                email=spec["email"],
                password=password_hash,
            )
            db.add(user)
        by_email[spec["email"]] = user

    db.flush()
    return by_email


def _add_post(
    db: Session,
    *,
    author: User,
    category: PostCategory,
    title: str,
    description: str,
    location: str,
    status: PostStatus,
    price: int,
    created_at: datetime,
    image_seeds: list[str],
    address: str | None = None,
    detail_address: str | None = None,
    lat: float | None = None,
    lng: float | None = None,
    available_date: date | None = None,
    deposit: int | None = None,
    monthly_rent: int | None = None,
    maintenance_fee: int | None = None,
    included_options: list[str] | None = None,
) -> Post:
    post = Post(
        category=category,
        title=title,
        price=price,
        status=status,
        location=location,
        description=description,
        address=address,
        detail_address=detail_address,
        latitude=lat,
        longitude=lng,
        distance_from_ssafy_meters=_distance(lat, lng) if lat is not None and lng is not None else None,
        available_date=available_date,
        deposit=deposit,
        monthly_rent=monthly_rent,
        maintenance_fee=maintenance_fee,
        included_options=included_options,
        landlord_consent_checked=True if category == PostCategory.ROOM else None,
        author_id=author.id,
        created_at=created_at,
        updated_at=created_at,
    )
    db.add(post)
    db.flush()

    for index, seed in enumerate(image_seeds):
        db.add(
            PostImage(
                post_id=post.id,
                url=_image_url(seed),
                public_id=f"demo-{seed}",
                sort_order=index,
            )
        )

    return post


def seed_posts(db: Session, users: dict[str, User]) -> list[Post]:
    demo = users[MAIN_EMAIL]
    minji = users[f"minji{DEMO_DOMAIN}"]
    seoyeon = users[f"seoyeon{DEMO_DOMAIN}"]
    junho = users[f"junho{DEMO_DOMAIN}"]
    haeun = users[f"haeun{DEMO_DOMAIN}"]

    jin_addr, jin_lat, jin_lng = LOCATIONS["jinpyeong"]
    inui_addr, inui_lat, inui_lng = LOCATIONS["inui"]
    station_addr, station_lat, station_lng = LOCATIONS["gumi_station"]
    samsung_addr, samsung_lat, samsung_lng = LOCATIONS["samsung"]
    campus_addr, campus_lat, campus_lng = LOCATIONS["campus"]

    specs: list[dict] = [
        {
            "author": demo,
            "category": PostCategory.ROOM,
            "title": "진평동 원룸 양도 (교육장 도보 12분)",
            "description": (
                "땡땡떙 동기분께 양도합니다. 26년 2월 입주 예정, 풀옵션 원룸이에요.\n"
                "보일러·에어컨 최근 교체했고, 관리비에 인터넷 포함입니다.\n"
                "주말 오후나 평일 저녁 7시 이후 방문 가능합니다."
            ),
            "location": f"{jin_addr} 123-4",
            "status": PostStatus.AVAILABLE,
            "price": 0,
            "deposit": 5_000_000,
            "monthly_rent": 350_000,
            "maintenance_fee": 50_000,
            "address": jin_addr,
            "detail_address": "123-4 302호",
            "lat": jin_lat,
            "lng": jin_lng,
            "available_date": date(2026, 2, 28),
            "included_options": ["에어컨", "냉장고", "세탁기", "인터넷"],
            "created_at": _days_ago(1, 10),
            "image_seeds": ["room-jinpyeong-1", "room-jinpyeong-2", "room-jinpyeong-3"],
        },
        {
            "author": minji,
            "category": PostCategory.ROOM,
            "title": "인의동 월세 양도 | 교육장 셔틀 5분",
            "description": (
                "구미 SSAFY 교육장 셔틀 5분 거리 원룸입니다. 1층이라 이사하기 편해요.\n"
                "집주인 확인 완료했고, 계약 승계 가능합니다."
            ),
            "location": f"{inui_addr} 88-2",
            "status": PostStatus.RESERVED,
            "price": 0,
            "deposit": 3_000_000,
            "monthly_rent": 280_000,
            "maintenance_fee": 40_000,
            "address": inui_addr,
            "detail_address": "88-2 101호",
            "lat": inui_lat,
            "lng": inui_lng,
            "available_date": date(2026, 3, 15),
            "included_options": ["에어컨", "가스레인지"],
            "created_at": _days_ago(2, 15),
            "image_seeds": ["room-inui-1", "room-inui-2"],
        },
        {
            "author": seoyeon,
            "category": PostCategory.ROOM,
            "title": "구미역 도보 8분 원룸",
            "description": "구미 캠퍼스에서 구미역까지 버스 10분. 조용한 원룸이고 주차·CCTV 있어요.",
            "location": station_addr,
            "status": PostStatus.AVAILABLE,
            "price": 0,
            "deposit": 4_000_000,
            "monthly_rent": 320_000,
            "maintenance_fee": 45_000,
            "address": station_addr,
            "detail_address": "역 앞 골목 2층",
            "lat": station_lat,
            "lng": station_lng,
            "available_date": date(2026, 4, 1),
            "included_options": ["에어컨", "세탁기"],
            "created_at": _days_ago(3, 9),
            "image_seeds": ["room-station-1"],
        },
        {
            "author": junho,
            "category": PostCategory.ROOM,
            "title": "삼성대로 빌라형 원룸 (양도 완료)",
            "description": "땡땡떙 단톡 통해 양도 완료된 글입니다. 참고용으로 남겨둡니다.",
            "location": samsung_addr,
            "status": PostStatus.DONE,
            "price": 0,
            "deposit": 6_000_000,
            "monthly_rent": 400_000,
            "maintenance_fee": 60_000,
            "address": samsung_addr,
            "detail_address": "201호",
            "lat": samsung_lat,
            "lng": samsung_lng,
            "created_at": _days_ago(14, 11),
            "image_seeds": ["room-samsung-1"],
        },
        {
            "author": haeun,
            "category": PostCategory.ITEM,
            "title": "IKEA 책상+의자 세트",
            "description": (
                "자취방에서 6개월 사용했습니다. 스크래치 거의 없어요.\n"
                "SSAFY 구미 교육장 앞 직거래 선호합니다."
            ),
            "location": campus_addr,
            "status": PostStatus.AVAILABLE,
            "price": 85_000,
            "created_at": _days_ago(0, 18),
            "image_seeds": ["item-desk-1", "item-desk-2"],
        },
        {
            "author": minji,
            "category": PostCategory.ITEM,
            "title": "미닉스 공기청정기 (필터 여분 포함)",
            "description": "원룸에 쓰기 좋은 사이즈입니다. 필터 1개 새것 같이 드립니다.",
            "location": f"{inui_addr} 근처",
            "status": PostStatus.AVAILABLE,
            "price": 120_000,
            "created_at": _days_ago(1, 20),
            "image_seeds": ["item-air-1"],
        },
        {
            "author": demo,
            "category": PostCategory.ITEM,
            "title": "전자레인지+냄비 세트",
            "description": "구미 자취 시작하시는 땡땡떙 동기분께 한 번에 드립니다.",
            "location": f"{jin_addr} 인근",
            "status": PostStatus.RESERVED,
            "price": 45_000,
            "created_at": _days_ago(4, 14),
            "image_seeds": ["item-kitchen-1", "item-kitchen-2"],
        },
        {
            "author": seoyeon,
            "category": PostCategory.ITEM,
            "title": "캠핑 의자+테이블",
            "description": "MT나 야외 스터디할 때 썼어요. 상태 양호합니다.",
            "location": "경북 구미시 형곡동",
            "status": PostStatus.AVAILABLE,
            "price": 35_000,
            "created_at": _days_ago(5, 16),
            "image_seeds": ["item-camp-1"],
        },
        {
            "author": junho,
            "category": PostCategory.BOOK,
            "title": "알고리즘 문제해결 전략 2판",
            "description": "필기 거의 없습니다. 구미 SSAFY 코테 준비 동기분 환영해요.",
            "location": "경북 구미시 인동",
            "status": PostStatus.AVAILABLE,
            "price": 22_000,
            "created_at": _days_ago(2, 13),
            "image_seeds": ["book-algo-1"],
        },
        {
            "author": haeun,
            "category": PostCategory.BOOK,
            "title": "코테 합격자 되기 (Python)",
            "description": "수업 들으며 썼습니다. 2~3장만 연필 체크 있어요.",
            "location": campus_addr,
            "status": PostStatus.AVAILABLE,
            "price": 18_000,
            "created_at": _days_ago(3, 11),
            "image_seeds": ["book-coding-1"],
        },
        {
            "author": minji,
            "category": PostCategory.BOOK,
            "title": "SQL 첫걸음",
            "description": "데이터베이스 수업 때 사용했습니다.",
            "location": f"{inui_addr} 근처",
            "status": PostStatus.DONE,
            "price": 12_000,
            "created_at": _days_ago(10, 10),
            "image_seeds": ["book-sql-1"],
        },
        {
            "author": demo,
            "category": PostCategory.BOOK,
            "title": "운영체제 아주 쉬운 세상",
            "description": "OS 수업 교재 양도합니다. 깨끗한 편이에요.",
            "location": f"{jin_addr} 인근",
            "status": PostStatus.AVAILABLE,
            "price": 15_000,
            "created_at": _days_ago(6, 9),
            "image_seeds": ["book-os-1"],
        },
    ]

    posts: list[Post] = []
    for spec in specs:
        posts.append(_add_post(db, **spec))
    return posts


def seed_favorites(db: Session, demo_user: User, posts: list[Post]) -> None:
    favorite_titles = {
        "진평동 원룸 양도 (교육장 도보 12분)",
        "미닉스 공기청정기 (필터 여분 포함)",
        "알고리즘 문제해결 전략 2판",
        "구미역 도보 8분 원룸",
    }
    for post in posts:
        if post.title in favorite_titles:
            exists = (
                db.query(Favorite)
                .filter(Favorite.user_id == demo_user.id, Favorite.post_id == post.id)
                .first()
            )
            if not exists:
                db.add(Favorite(user_id=demo_user.id, post_id=post.id))


def seed_chats(db: Session, users: dict[str, User], posts: list[Post]) -> None:
    demo = users[MAIN_EMAIL]
    minji = users[f"minji{DEMO_DOMAIN}"]
    seoyeon = users[f"seoyeon{DEMO_DOMAIN}"]

    post_by_title = {post.title: post for post in posts}

    def ensure_room(post: Post, buyer: User) -> ChatRoom:
        room = (
            db.query(ChatRoom)
            .filter(
                ChatRoom.post_id == post.id,
                ChatRoom.seller_id == post.author_id,
                ChatRoom.buyer_id == buyer.id,
            )
            .first()
        )
        if room:
            return room
        room = ChatRoom(post_id=post.id, seller_id=post.author_id, buyer_id=buyer.id)
        db.add(room)
        db.flush()
        return room

    def add_messages(room: ChatRoom, items: list[tuple[User, str, int]]) -> None:
        for sender, content, minutes_ago in items:
            created = datetime.now(KST) - timedelta(minutes=minutes_ago)
            db.add(
                Message(
                    chat_room_id=room.id,
                    sender_id=sender.id,
                    content=content,
                    created_at=created,
                )
            )
        room.updated_at = datetime.now(KST)

    room1 = ensure_room(post_by_title["인의동 월세 양도 | 교육장 셔틀 5분"], demo)
    add_messages(
        room1,
        [
            (demo, "안녕하세요! 게시글 보고 연락드렸어요.", 180),
            (minji, "네 안녕하세요! 언제 방문 가능하세요?", 175),
            (demo, "이번 주 토요일 오후 2시쯤 괜찮을까요?", 170),
            (minji, "네 그때 뵙겠습니다. 주소는 상세에 적어둔 곳이에요.", 165),
            (demo, "확인했습니다. 그때 뵐게요!", 160),
        ],
    )

    room2 = ensure_room(post_by_title["구미역 도보 8분 원룸"], demo)
    add_messages(
        room2,
        [
            (demo, "혹시 아직 양도 가능할까요?", 90),
            (seoyeon, "네 아직 가능합니다!", 85),
            (demo, "관리비에 수도 포함인가요?", 80),
            (seoyeon, "네 수도·인터넷 포함이에요.", 75),
        ],
    )

    room3 = ensure_room(post_by_title["IKEA 책상+의자 세트"], demo)
    add_messages(
        room3,
        [
            (demo, "책상 세트 아직 있나요?", 45),
            (users[f"haeun{DEMO_DOMAIN}"], "네 아직 있어요. 교육장 앞에서 거래 가능해요.", 40),
            (demo, "좋아요. 오늘 저녁 6시 어떠세요?", 35),
        ],
    )


def seed_demo_data(db: Session) -> None:
    users = seed_users(db)
    posts = seed_posts(db, users)
    seed_favorites(db, users[MAIN_EMAIL], posts)
    seed_chats(db, users, posts)
    db.commit()


def main() -> int:
    parser = argparse.ArgumentParser(description="들락날룸 시연용 더미 데이터 시드")
    parser.add_argument("--reset", action="store_true", help="기존 시연 데이터 삭제 후 재생성")
    args = parser.parse_args()

    db = SessionLocal()
    try:
        if args.reset:
            reset_demo_data(db)
            print("기존 시연 데이터를 삭제했습니다.")

        existing = db.query(User).filter(User.email == MAIN_EMAIL).first()
        if existing and not args.reset:
            print("시연 데이터가 이미 있습니다. 재생성하려면 --reset 옵션을 사용하세요.")
            return 0

        if args.reset or not existing:
            seed_demo_data(db)
            print("시연 데이터 생성 완료.\n")
            print("=== 시연 로그인 계정 (비밀번호 공통) ===")
            print(f"비밀번호: {DEMO_PASSWORD}\n")
            for spec in USERS:
                marker = " ← 메인 시연 계정" if spec["email"] == MAIN_EMAIL else ""
                print(f"  {spec['nickname']:4}  {spec['email']}{marker}")
            print("\n카테고리별 게시글·찜·채팅이 준비되어 있습니다.")
    except Exception as exc:
        db.rollback()
        print(f"시드 실패: {exc}", file=sys.stderr)
        return 1
    finally:
        db.close()

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
