from pydantic import BaseModel


class FavoriteStatusRead(BaseModel):
    saved: bool
