# SSAFY Service

SSAFY 구미 교육생을 위한 원룸/생활물품/교재 인수인계 MVP입니다.

## Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, React Query, React Hook Form
- Backend: FastAPI, SQLAlchemy, Alembic, Pydantic
- DB: MySQL
- Image: Cloudinary
- Map: Kakao Local API with mock fallback
- Infra: Docker Compose

## Setup

```bash
docker compose up --build
```

Cloudinary나 Kakao API 키를 사용할 때는 `.env.example`을 복사해 값을 채웁니다.

```bash
cp .env.example .env
```

URLs:

- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- API Docs: http://localhost:8000/docs
- MySQL from host: localhost:3307

## Notes

- `USE_MOCK_GEOCODE=true`이면 Kakao API 키 없이도 구미 주소 mock 좌표로 거리 계산을 테스트할 수 있습니다.
- Cloudinary 환경 변수가 비어 있으면 로컬 개발용 placeholder 이미지 URL로 업로드됩니다. 실서비스에서는 Cloudinary 값을 설정하세요.
- 게시글 이미지는 최대 5장까지 등록할 수 있습니다.
- 상세 구현 범위는 `docs/` 문서를 기준으로 합니다.
