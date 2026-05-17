import math


def calculate_distance_meters(lat1: float, lng1: float, lat2: float, lng2: float) -> int:
    radius_km = 6371
    d_lat = math.radians(lat2 - lat1)
    d_lng = math.radians(lng2 - lng1)
    a = (
        math.sin(d_lat / 2) ** 2
        + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(d_lng / 2) ** 2
    )
    distance_km = radius_km * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(distance_km * 1000)

