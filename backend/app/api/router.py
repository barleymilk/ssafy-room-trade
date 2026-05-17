from fastapi import APIRouter

from app.api.routes import chat, favorites, geocode, posts, users

api_router = APIRouter()
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(posts.router, prefix="/posts", tags=["posts"])
api_router.include_router(favorites.router, prefix="/favorites", tags=["favorites"])
api_router.include_router(geocode.router, prefix="/geocode", tags=["geocode"])
api_router.include_router(chat.router, prefix="/chatrooms", tags=["chatrooms"])

