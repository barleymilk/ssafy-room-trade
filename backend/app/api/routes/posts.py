import json
from datetime import date

from fastapi import APIRouter, Depends, File, Form, Header, HTTPException, UploadFile
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.models.post import Post, PostCategory, PostImage, PostStatus
from app.models.user import User
from app.schemas.post import PostDetailRead, PostListRead, PostStatusUpdate
from app.services.cloudinary_upload import upload_images
from app.services.geocode import geocode_address

router = APIRouter()


def require_user(db: Session, user_id: str | None) -> User:
    if not user_id:
        raise HTTPException(status_code=401, detail="x-user-id 헤더가 필요합니다.")
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=401, detail="사용자를 찾을 수 없습니다.")
    return user


@router.get("", response_model=list[PostListRead])
def list_posts(
    category: PostCategory | None = None,
    status: PostStatus | None = None,
    db: Session = Depends(get_db),
) -> list[PostListRead]:
    query = db.query(Post).options(joinedload(Post.author), joinedload(Post.images))
    if category:
        query = query.filter(Post.category == category)
    if status:
        query = query.filter(Post.status == status)
    posts = query.order_by(Post.created_at.desc()).all()
    return [_to_post_list(post) for post in posts]


@router.get("/mine", response_model=list[PostListRead])
def list_my_posts(
    status: PostStatus | None = None,
    x_user_id: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> list[PostListRead]:
    user = require_user(db, x_user_id)
    query = (
        db.query(Post)
        .options(joinedload(Post.author), joinedload(Post.images))
        .filter(Post.author_id == user.id)
    )
    if status:
        query = query.filter(Post.status == status)
    posts = query.order_by(Post.created_at.desc()).all()
    return [_to_post_list(post) for post in posts]


@router.get("/{post_id}", response_model=PostDetailRead)
def get_post(post_id: int, db: Session = Depends(get_db)) -> Post:
    post = (
        db.query(Post)
        .options(joinedload(Post.author), joinedload(Post.images))
        .filter(Post.id == post_id)
        .first()
    )
    if not post:
        raise HTTPException(status_code=404, detail="게시글을 찾을 수 없습니다.")
    return post


@router.post("", response_model=dict[str, int])
async def create_post(
    category: PostCategory = Form(...),
    title: str = Form(...),
    price: int = Form(0),
    location: str = Form(...),
    description: str = Form(...),
    address: str | None = Form(None),
    detail_address: str | None = Form(None),
    available_date: date | None = Form(None),
    deposit: int | None = Form(None),
    monthly_rent: int | None = Form(None),
    maintenance_fee: int | None = Form(None),
    included_options: str | None = Form(None),
    landlord_consent_checked: bool | None = Form(None),
    images: list[UploadFile] | None = File(default=None),
    x_user_id: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> dict[str, int]:
    user = require_user(db, x_user_id)

    if category == PostCategory.ROOM and not landlord_consent_checked:
        raise HTTPException(status_code=400, detail="원룸 등록은 집주인/관리자 확인이 필요합니다.")

    geocode = None
    if category == PostCategory.ROOM:
        if not address:
            raise HTTPException(status_code=400, detail="원룸 등록에는 주소가 필요합니다.")
        geocode = await geocode_address(address)

    uploaded = await upload_images(images or [])
    options = json.loads(included_options) if included_options else None

    post = Post(
        category=category,
        title=title,
        price=price,
        location=location,
        description=description,
        address=address,
        detail_address=detail_address,
        latitude=geocode.latitude if geocode else None,
        longitude=geocode.longitude if geocode else None,
        distance_from_ssafy_meters=geocode.distance_from_ssafy_meters if geocode else None,
        available_date=available_date,
        deposit=deposit,
        monthly_rent=monthly_rent,
        maintenance_fee=maintenance_fee,
        included_options=options,
        landlord_consent_checked=landlord_consent_checked,
        author_id=user.id,
    )
    db.add(post)
    db.flush()

    for index, image in enumerate(uploaded):
        db.add(
            PostImage(
                post_id=post.id,
                url=str(image["url"]),
                public_id=image["public_id"],
                sort_order=index,
            )
        )

    db.commit()
    return {"id": post.id}


@router.patch("/{post_id}/status", response_model=dict[str, str | int])
def update_post_status(
    post_id: int,
    payload: PostStatusUpdate,
    x_user_id: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> dict[str, str | int]:
    user = require_user(db, x_user_id)
    post = db.get(Post, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="게시글을 찾을 수 없습니다.")
    if post.author_id != user.id:
        raise HTTPException(status_code=403, detail="작성자만 상태를 변경할 수 있습니다.")

    post.status = payload.status
    db.commit()
    return {"id": post.id, "status": post.status.value}


@router.delete("/{post_id}", response_model=dict[str, int])
def delete_post(
    post_id: int,
    x_user_id: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> dict[str, int]:
    user = require_user(db, x_user_id)
    post = db.get(Post, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="게시글을 찾을 수 없습니다.")
    if post.author_id != user.id:
        raise HTTPException(status_code=403, detail="작성자만 삭제할 수 있습니다.")

    db.delete(post)
    db.commit()
    return {"id": post_id}


def _to_post_list(post: Post) -> PostListRead:
    thumbnail = post.images[0].url if post.images else None
    return PostListRead(
        id=post.id,
        category=post.category,
        title=post.title,
        price=post.price,
        status=post.status,
        location=post.location,
        thumbnail_url=thumbnail,
        distance_from_ssafy_meters=post.distance_from_ssafy_meters,
        author=post.author,
        created_at=post.created_at,
        updated_at=post.updated_at,
        deposit=post.deposit,
        monthly_rent=post.monthly_rent,
    )
