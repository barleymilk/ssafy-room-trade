from datetime import date, datetime

from pydantic import BaseModel

from app.models.post import PostCategory, PostStatus
from app.schemas.user import UserRead


class PostImageRead(BaseModel):
    id: int
    url: str
    sort_order: int

    model_config = {"from_attributes": True}


class PostListRead(BaseModel):
    id: int
    category: PostCategory
    title: str
    price: int
    status: PostStatus
    location: str
    thumbnail_url: str | None = None
    distance_from_ssafy_meters: int | None = None
    author: UserRead
    created_at: datetime
    updated_at: datetime
    deposit: int | None = None
    monthly_rent: int | None = None

    model_config = {"from_attributes": True}


class PostDetailRead(BaseModel):
    id: int
    category: PostCategory
    title: str
    price: int
    status: PostStatus
    location: str
    description: str
    address: str | None = None
    detail_address: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    distance_from_ssafy_meters: int | None = None
    available_date: date | None = None
    deposit: int | None = None
    monthly_rent: int | None = None
    maintenance_fee: int | None = None
    included_options: list[str] | None = None
    landlord_consent_checked: bool | None = None
    images: list[PostImageRead]
    author: UserRead
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class PostStatusUpdate(BaseModel):
    status: PostStatus

