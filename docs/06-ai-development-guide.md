# Codex/Cursor 개발 지침

## 구현 목표

이 저장소에는 SSAFY 구미 교육생을 위한 원룸/생활물품/교재 인수인계 MVP를 구현한다.

AI 개발 도구는 아래 문서를 우선순위대로 읽고 작업한다.

1. `docs/README.md`
2. `docs/01-product-requirements.md`
3. `docs/02-screens-and-flows.md`
4. `docs/03-api-spec.md`
5. `docs/04-data-model.md`
6. `docs/05-implementation-plan.md`

## 구현 범위 고정

반드시 구현한다.

- 더미 로그인
- 게시글 목록/상세/등록
- 서버 이미지 업로드
- 원룸 등록 전 집주인 확인 모달
- SSAFY 구미 교육장과 원룸 사이 직선 거리 계산
- 1:1 문의 채팅
- 거래 상태 변경

구현하지 않는다.

- 실제 SSAFY 인증
- WebSocket 실시간 채팅
- 결제
- 푸시 알림
- 리뷰/평점
- 관리자 기능
- 도보/대중교통 경로 계산

## 권장 구현 방식

프론트:

- React + Vite
- React Router
- API 호출은 `src/api` 같은 별도 모듈로 분리
- 현재 사용자는 localStorage에 저장

백엔드:

- Express
- SQLAlchemy + Alembic
- MySQL
- 이미지 업로드는 FastAPI multipart + Cloudinary SDK
- DB에는 Cloudinary secure URL과 public_id만 저장

지도:

- Kakao Maps API 또는 Naver Maps API의 geocoding API 사용
- API 키는 서버 환경 변수에서 읽기
- 프론트에서 지도 API 키를 직접 사용하지 않기

## 환경 변수 예시

```txt
DATABASE_URL="file:./dev.db"
PORT=3000
MAP_PROVIDER="kakao"
KAKAO_REST_API_KEY=""
NAVER_MAP_CLIENT_ID=""
NAVER_MAP_CLIENT_SECRET=""
SSAFY_GUMI_LAT=""
SSAFY_GUMI_LNG=""
```

주의:

- `SSAFY_GUMI_LAT`, `SSAFY_GUMI_LNG`는 구현 전 정확한 좌표를 확인해 넣는다.
- 좌표가 비어 있으면 서버 시작 시 명확한 에러를 내거나 mock 값을 사용한다.

## 지도 API fallback

해커톤 환경에서 API 키 발급이나 네트워크 문제가 생길 수 있다.

그래서 개발 중에는 fallback을 허용한다.

- 환경 변수 `USE_MOCK_GEOCODE=true`일 때 mock geocode 사용
- 구미 주요 주소 키워드에 대해 좌표를 반환
- 발표 전 실제 API가 동작하면 실제 API로 전환

fallback 예시:

```js
const mockGeocode = [
  {
    keyword: "진평동",
    latitude: 36.0,
    longitude: 128.0
  }
];
```

## 거리 계산

직선 거리만 계산한다.

함수명 예시:

```js
calculateDistanceMeters(lat1, lng1, lat2, lng2)
```

반환값:

- meter 단위 integer

표시 함수:

- 1000m 미만: `약 850m`
- 1000m 이상: `약 1.4km`

## UI 문구

서비스명 후보:

- 싸피패스
- SSAFY Relay
- 싸피릴레이

원룸 확인 모달 문구:

```txt
원룸 인수 등록 전 확인이 필요해요.
임대차 계약에 따라 제3자에게 방을 인도하거나 승계하려면 집주인 또는 관리자의 사전 동의가 필요할 수 있습니다.
집주인/관리자에게 양도 가능 여부를 확인했나요?
```

상세 안내 문구:

```txt
작성자가 집주인/관리자 확인을 완료했다고 표시한 게시글입니다.
계약 조건은 직접 재확인하세요.
```

피해야 할 문구:

- 안전 매물
- 검증 완료
- 계약 가능 보장
- 합법 매물

## API 구현 체크리스트

- `GET /api/users/mock`
- `GET /api/posts`
- `GET /api/posts/:id`
- `POST /api/posts`
- `PATCH /api/posts/:id/status`
- `GET /api/geocode`
- `POST /api/chatrooms`
- `GET /api/chatrooms`
- `GET /api/chatrooms/:id/messages`
- `POST /api/chatrooms/:id/messages`

## 프론트 구현 체크리스트

- 로그인 화면
- 게시글 목록
- 게시글 상세
- 게시글 등록
- 이미지 업로드 미리보기
- 원룸 주소 확인과 거리 표시
- 원룸 확인 모달
- 채팅방 목록
- 채팅 상세

## 검증 시나리오

1. 김싸피로 로그인한다.
2. 원룸 인수 글쓰기를 시작한다.
3. 주소를 입력하고 SSAFY 구미 교육장까지 거리를 확인한다.
4. 이미지 1-3장을 업로드한다.
5. 등록을 누르면 집주인 확인 모달이 뜬다.
6. `아직 확인 전`을 누르면 등록되지 않는다.
7. 다시 등록하고 `확인했어요`를 누르면 등록된다.
8. 이싸피로 로그인한다.
9. 방금 등록한 게시글 상세로 이동한다.
10. `문의하기`를 눌러 채팅방을 만든다.
11. 메시지를 보낸다.
12. 김싸피로 로그인해 채팅방에서 메시지를 확인한다.
13. 김싸피가 게시글 상태를 `예약중`으로 바꾼다.
