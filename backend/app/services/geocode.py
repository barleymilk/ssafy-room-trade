import httpx
from fastapi import HTTPException

from app.core.config import settings
from app.schemas.geocode import GeocodeRead
from app.services.distance import calculate_distance_meters


MOCK_COORDINATES = [
    ("진평동", 36.0986, 128.4218),
    ("인의동", 36.1044, 128.4310),
    ("구미", 36.1195, 128.3446),
]


async def geocode_address(address: str) -> GeocodeRead:
    # if settings.use_mock_geocode or not settings.kakao_rest_api_key:
    #     return _mock_geocode(address)
    print(f"검색어: {address}", flush=True)

    async with httpx.AsyncClient(timeout=5) as client:
        response = await client.get(
            "https://dapi.kakao.com/v2/local/search/address.json",
            params={"query": address, "analyze_type": "exact"},
            headers={"Authorization": f"KakaoAK {settings.kakao_rest_api_key}"},
        )

    print(f"[카카오 응답 도착] HTTP 상태 코드: {response.status_code}", flush=True)
    print(f"[카카오 실제 JSON 데이터]: {response.json()}", flush=True)
    print("[END] geocode_address 함수 종료!\n", flush=True)

    if response.status_code != 200:
        raise HTTPException(status_code=502, detail="지도 API 요청에 실패했습니다.")

    documents = response.json().get("documents", [])
    if not documents:
        return _build_result(
            address=f"{address} (위치 확인 불가)",
            latitude=settings.ssafy_gumi_lat,
            longitude=settings.ssafy_gumi_lng
        )

    first = documents[0]
    latitude = float(first["y"])
    longitude = float(first["x"])
    return _build_result(address, latitude, longitude)


def _mock_geocode(address: str) -> GeocodeRead:
    for keyword, latitude, longitude in MOCK_COORDINATES:
        if keyword in address:
            return _build_result(address, latitude, longitude)
    return _build_result(address, 36.0986, 128.4218)


def _build_result(address: str, latitude: float, longitude: float) -> GeocodeRead:
    distance = calculate_distance_meters(
        settings.ssafy_gumi_lat,
        settings.ssafy_gumi_lng,
        latitude,
        longitude,
    )
    return GeocodeRead(
        address=address,
        latitude=latitude,
        longitude=longitude,
        distance_from_ssafy_meters=distance,
    )

