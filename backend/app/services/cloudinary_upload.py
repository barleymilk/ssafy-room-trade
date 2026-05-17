from fastapi import HTTPException, UploadFile

from app.core.config import settings


async def upload_images(files: list[UploadFile]) -> list[dict[str, str | None]]:
    if len(files) > 3:
        raise HTTPException(status_code=400, detail="이미지는 최대 3장까지 업로드할 수 있습니다.")

    if not files:
        return []

    if not (
        settings.cloudinary_cloud_name
        and settings.cloudinary_api_key
        and settings.cloudinary_api_secret
    ):
        raise HTTPException(status_code=500, detail="Cloudinary 환경 변수가 설정되지 않았습니다.")

    import cloudinary
    import cloudinary.uploader

    cloudinary.config(
        cloud_name=settings.cloudinary_cloud_name,
        api_key=settings.cloudinary_api_key,
        api_secret=settings.cloudinary_api_secret,
        secure=True,
    )

    uploaded: list[dict[str, str | None]] = []
    for file in files:
        if file.content_type not in {"image/jpeg", "image/png", "image/webp"}:
            raise HTTPException(status_code=400, detail="jpg, png, webp 이미지만 업로드할 수 있습니다.")

        content = await file.read()
        result = cloudinary.uploader.upload(content, folder="ssafy-service")
        uploaded.append({"url": result.get("secure_url"), "public_id": result.get("public_id")})

    return uploaded

