from pydantic import BaseModel


class GeocodeRead(BaseModel):
    address: str
    latitude: float
    longitude: float
    distance_from_ssafy_meters: int

