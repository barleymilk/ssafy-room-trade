from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.api.routes.posts import _to_post_list
from app.api.routes.users import get_current_user
from app.core.database import get_db
from app.models.favorite import Favorite
from app.models.post import Post, PostCategory
from app.models.user import User
from app.schemas.favorite import FavoriteStatusRead
from app.schemas.post import PostListRead

router = APIRouter()


@router.get("", response_model=list[PostListRead])
def list_favorites(
    category: PostCategory | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[PostListRead]:
    query = (
        db.query(Post)
        .join(Favorite, Favorite.post_id == Post.id)
        .options(joinedload(Post.author), joinedload(Post.images))
        .filter(Favorite.user_id == current_user.id)
    )
    if category:
        query = query.filter(Post.category == category)
    posts = query.order_by(Favorite.created_at.desc()).all()
    return [_to_post_list(post) for post in posts]


@router.get("/ids", response_model=list[int])
def list_favorite_ids(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[int]:
    rows = (
        db.query(Favorite.post_id)
        .filter(Favorite.user_id == current_user.id)
        .order_by(Favorite.created_at.desc())
        .all()
    )
    return [row[0] for row in rows]


@router.get("/{post_id}", response_model=FavoriteStatusRead)
def get_favorite_status(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> FavoriteStatusRead:
    saved = (
        db.query(Favorite)
        .filter(Favorite.user_id == current_user.id, Favorite.post_id == post_id)
        .first()
        is not None
    )
    return FavoriteStatusRead(saved=saved)


@router.post("/{post_id}", status_code=201, response_model=FavoriteStatusRead)
def add_favorite(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> FavoriteStatusRead:
    post = db.get(Post, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="게시글을 찾을 수 없습니다.")

    existing = (
        db.query(Favorite)
        .filter(Favorite.user_id == current_user.id, Favorite.post_id == post_id)
        .first()
    )
    if not existing:
        db.add(Favorite(user_id=current_user.id, post_id=post_id))
        db.commit()

    return FavoriteStatusRead(saved=True)


@router.delete("/{post_id}", response_model=FavoriteStatusRead)
def remove_favorite(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> FavoriteStatusRead:
    favorite = (
        db.query(Favorite)
        .filter(Favorite.user_id == current_user.id, Favorite.post_id == post_id)
        .first()
    )
    if favorite:
        db.delete(favorite)
        db.commit()
    return FavoriteStatusRead(saved=False)
