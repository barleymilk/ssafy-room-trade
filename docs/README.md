# SSAFY 생활 인수인계 서비스 개발 문서

이 문서는 Codex, Cursor 같은 AI 개발 도구가 바로 구현에 착수할 수 있도록 작성한 MVP 명세다.

## 서비스 개요

SSAFY 교육생이 중도 취업, 퇴소, 지역 이동 시 원룸, 생활물품, 교재를 다른 SSAFY 교육생에게 인수인계할 수 있는 서비스다.

핵심 차별점은 다음과 같다.

- SSAFY 교육생 맥락에 맞춘 원룸/생활물품/교재 양도
- 원룸 등록 시 집주인 또는 관리자 확인 안내
- SSAFY 구미 교육장과 원룸 사이 거리 계산
- 이미지가 포함된 게시글 등록
- 게시글 작성자와 관심 사용자의 1:1 문의 채팅

## MVP 범위

포함한다.

- 더미 로그인
- 게시글 목록/상세/등록
- 이미지 서버 업로드
- 원룸 등록 전 집주인 확인 모달
- SSAFY 구미 교육장 기준 거리 계산
- 1:1 문의 채팅
- 거래 상태 변경

제외한다.

- 실제 SSAFY 인증
- 결제
- 실시간 WebSocket 채팅
- 푸시 알림
- 리뷰/평점
- 관리자 페이지
- 계약서 관리
- 도보/대중교통 경로 계산

## 문서 목록

- [01-product-requirements.md](./01-product-requirements.md): 제품 요구사항
- [02-screens-and-flows.md](./02-screens-and-flows.md): 화면과 사용자 흐름
- [03-api-spec.md](./03-api-spec.md): 백엔드 API 명세
- [04-data-model.md](./04-data-model.md): DB 모델과 필드
- [05-implementation-plan.md](./05-implementation-plan.md): 8시간 구현 계획
- [06-ai-development-guide.md](./06-ai-development-guide.md): Codex/Cursor 작업 지침
- [07-design-prompts.md](./07-design-prompts.md): Google Stitch/Figma AI 화면별 디자인 프롬프트

## 권장 기술 스택

8시간 해커톤 MVP 기준 권장 조합이다.

- Frontend: React + Vite + React Router
- Backend: Node.js + Express
- DB: MySQL
- ORM: SQLAlchemy + Alembic
- Image Upload: Cloudinary
- Map/Geocode: Kakao Maps API 또는 Naver Maps API
- Styling: Tailwind CSS 또는 단순 CSS

백엔드와 지도 API를 반드시 포함해야 하므로, 프론트 단독 localStorage 구현은 사용하지 않는다.

현재 루트 프로젝트는 React, TypeScript, FastAPI, MySQL, Cloudinary, Kakao Local API, Docker Compose 기준으로 생성되어 있다.
