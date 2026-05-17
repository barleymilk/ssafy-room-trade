import json
from datetime import date

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.api.routes.users import get_current_user
from app.core.database import get_db
from app.models.post import Post, PostCategory, PostImage, PostStatus
from app.models.user import User
from app.schemas.post import PostDetailRead, PostListRead, PostStatusUpdate
from app.services.cloudinary_upload import upload_images
from app.services.geocode import geocode_address

router = APIRouter()


@router.get("", response_model=list[PostListRead])
def list_posts(
    category: PostCategory | None = None,
    status: PostStatus | None = None,
    q: str | None = Query(default=None, description="검색어 (제목·설명·위치)"),
    keyword: str | None = Query(default=None, description="검색어 (q와 동일)"),
    db: Session = Depends(get_db),
) -> list[PostListRead]:
    query = db.query(Post).options(joinedload(Post.author), joinedload(Post.images))
    if category:
        query = query.filter(Post.category == category)
    if status:
        query = query.filter(Post.status == status)

    search_term = (q or keyword or "").strip()
    if search_term:
        pattern = f"%{search_term}%"
        query = query.filter(
            or_(
                Post.title.ilike(pattern),
                Post.description.ilike(pattern),
                Post.location.ilike(pattern),
                Post.address.ilike(pattern),
            )
        )

    posts = query.order_by(Post.created_at.desc()).all()
    return [_to_post_list(post) for post in posts]


@router.get("/mine", response_model=list[PostListRead])
def list_my_posts(
    status: PostStatus | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[PostListRead]:
    query = (
        db.query(Post)
        .options(joinedload(Post.author), joinedload(Post.images))
        .filter(Post.author_id == current_user.id)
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
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, int]:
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
        author_id=current_user.id,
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


@router.patch("/{post_id}", response_model=PostDetailRead)
async def update_post(
    post_id: int,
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
    retained_image_ids: str | None = Form(None),
    images: list[UploadFile] | None = File(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PostDetailRead:
    post = (
        db.query(Post)
        .options(joinedload(Post.author), joinedload(Post.images))
        .filter(Post.id == post_id)
        .first()
    )
    if not post:
        raise HTTPException(status_code=404, detail="게시글을 찾을 수 없습니다.")
    if post.author_id != current_user.id:
        raise HTTPException(status_code=403, detail="작성자만 수정할 수 있습니다.")

    post.title = title
    post.price = price
    post.location = location
    post.description = description

    if post.category == PostCategory.ROOM:
        post.deposit = deposit
        post.monthly_rent = monthly_rent
        post.maintenance_fee = maintenance_fee
        post.available_date = available_date
        post.detail_address = detail_address
        post.included_options = json.loads(included_options) if included_options else None
        if landlord_consent_checked is not None:
            post.landlord_consent_checked = landlord_consent_checked

        if address:
            geocode = await geocode_address(address)
            post.address = geocode.address
            post.latitude = geocode.latitude
            post.longitude = geocode.longitude
            post.distance_from_ssafy_meters = geocode.distance_from_ssafy_meters

    if retained_image_ids is not None or images:
        keep_ids: set[int] = set()
        if retained_image_ids:
            keep_ids = {
                int(item)
                for item in retained_image_ids.split(",")
                if item.strip().isdigit()
            }

        for image in list(post.images):
            if image.id not in keep_ids:
                db.delete(image)

        uploaded = await upload_images(images or [])
        next_order = len(keep_ids)
        for index, image in enumerate(uploaded):
            db.add(
                PostImage(
                    post_id=post.id,
                    url=str(image["url"]),
                    public_id=image["public_id"],
                    sort_order=next_order + index,
                )
            )

    db.commit()
    updated = (
        db.query(Post)
        .options(joinedload(Post.author), joinedload(Post.images))
        .filter(Post.id == post_id)
        .first()
    )
    if not updated:
        raise HTTPException(status_code=404, detail="게시글을 찾을 수 없습니다.")
    return updated


@router.patch("/{post_id}/status", response_model=dict[str, str | int])
def update_post_status(
    post_id: int,
    payload: PostStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str | int]:
    post = db.get(Post, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="게시글을 찾을 수 없습니다.")
    if post.author_id != current_user.id:
        raise HTTPException(status_code=403, detail="작성자만 상태를 변경할 수 있습니다.")

    post.status = payload.status
    db.commit()
    return {"id": post.id, "status": post.status.value}


@router.delete("/{post_id}", response_model=dict[str, int])
def delete_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, int]:
    post = db.get(Post, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="게시글을 찾을 수 없습니다.")
    if post.author_id != current_user.id:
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