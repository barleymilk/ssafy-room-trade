from fastapi import APIRouter, Query

from app.schemas.geocode import GeocodeRead
from app.services.geocode import geocode_address

router = APIRouter()


@router.get("", response_model=GeocodeRead)
async def geocode(address: str = Query(min_length=2)) -> GeocodeRead:
    return await geocode_address(address)

