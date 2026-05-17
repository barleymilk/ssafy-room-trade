import hashlib

from fastapi import HTTPException, UploadFile

from app.core.config import settings

MAX_IMAGES = 5
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}


def _cloudinary_configured() -> bool:
    return bool(
        settings.cloudinary_cloud_name
        and settings.cloudinary_api_key
        and settings.cloudinary_api_secret
    )


async def upload_images(files: list[UploadFile]) -> list[dict[str, str | None]]:
    if len(files) > MAX_IMAGES:
        raise HTTPException(status_code=400, detail=f"이미지는 최대 {MAX_IMAGES}장까지 업로드할 수 있습니다.")

    if not files:
        return []

    if not _cloudinary_configured():
        return await _mock_upload_images(files)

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
        if file.content_type not in ALLOWED_TYPES:
            raise HTTPException(status_code=400, detail="jpg, png, webp 이미지만 업로드할 수 있습니다.")

        content = await file.read()
        result = cloudinary.uploader.upload(content, folder="ssafy-service")
        uploaded.append({"url": result.get("secure_url"), "public_id": result.get("public_id")})

    return uploaded


async def _mock_upload_images(files: list[UploadFile]) -> list[dict[str, str | None]]:
    uploaded: list[dict[str, str | None]] = []
    for index, file in enumerate(files):
        if file.content_type not in ALLOWED_TYPES:
            raise HTTPException(status_code=400, detail="jpg, png, webp 이미지만 업로드할 수 있습니다.")

        await file.read()
        seed = hashlib.md5(f"{file.filename}-{index}".encode()).hexdigest()[:10]
        uploaded.append(
            {
                "url": f"https://picsum.photos/seed/{seed}/800/600",
                "public_id": f"mock-{seed}",
            }
        )
    return uploaded
