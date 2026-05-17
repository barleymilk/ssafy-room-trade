# 화면별 디자인 생성 프롬프트

Google Stitch 또는 Figma AI에 각 화면별로 입력할 수 있는 프롬프트다.

## 공통 디자인 지침

모든 화면 프롬프트에 아래 디자인 시스템을 함께 적용한다.

```txt
Create a clean, modern, production-ready Korean web app UI for a SSAFY student handoff marketplace.
Use a practical marketplace interface for repeated daily use: crisp spacing, clear hierarchy, high contrast, and restrained visual polish.
The app helps SSAFY students hand off studio rooms, household items, and textbooks to other students.

Use this exact color palette:
- App Background #f8fafc: bright neutral canvas for a modern product interface.
- Surface #ffffff: clean cards, panels, forms, and modal surfaces.
- Ink #111827: primary text and strong headings.
- Muted Slate #64748b: secondary text, metadata, placeholders, and helper copy.
- Border #e2e8f0: subtle dividers, input borders, and card outlines.
- Primary Blue #2563eb: primary actions, active navigation, and key interactive states.
- Teal Accent #14b8a6: positive highlights, distance chips, and lightweight success states.
- Amber Notice #f59e0b: calm caution or confirmation notices.

Style requirements:
- Use Primary Blue for primary navigation, primary buttons, and selected controls.
- Use Teal Accent for distance information, positive chips, and helpful highlights.
- Use Amber Notice only for calm caution or confirmation surfaces.
- Use App Background as the main page background.
- Use Surface for cards, forms, modals, popovers, and list rows.
- Use Ink for primary text and Muted Slate for secondary text.
- Use Border for dividers, input borders, and subtle card outlines.
- Keep cards compact with 8px border radius or less.
- Use soft shadows sparingly; prefer borders and whitespace over heavy elevation.
- Avoid decorative gradient blobs, oversized hero sections, or marketing-style layouts.
- Use clean Korean UI copy.
- Desktop width should feel like a real web app dashboard, with responsive mobile behavior.
- Use realistic image placeholders for rooms, desks, books, and household items.
- Prioritize clarity, scanability, trust, and a contemporary SaaS marketplace feel.
```

## 1. 로그인 화면

```txt
Design the login screen for "싸피릴레이", a Korean SSAFY student handoff marketplace.

Context:
Users choose a mock SSAFY student account for the MVP instead of using real authentication.

Layout:
- Centered compact login panel on an App Background #f8fafc page.
- Top area with app name "싸피릴레이" and short subtitle "SSAFY 구미 생활 인수인계".
- Three selectable user rows:
  - 구미 12기 김싸피
  - 구미 13기 이싸피
  - 구미 12기 박싸피
- Each user row should look like a clean list item, not a large marketing card.
- Include a small user icon or avatar placeholder.
- Primary action visual style should use Primary Blue #2563eb.

Tone:
Trustworthy, calm, modern, simple, practical.

Do not include:
- Social login buttons
- Password fields
- Decorative hero illustration
- Long onboarding text
```

## 2. 게시글 목록 화면

```txt
Design the post listing screen for "싸피릴레이", a Korean SSAFY student marketplace for handing off studio rooms, household items, and textbooks.

Layout:
- Top navigation bar with app name on the left.
- Right side actions: "채팅", "글쓰기", and current user.
- Page title: "구미 생활 인수인계".
- Short supporting text: "원룸, 생활물품, 교재를 SSAFY 교육생끼리 이어받습니다."
- Category filter segmented controls:
  - 전체
  - 원룸
  - 생활물품
  - 교재
- Optional status filter:
  - 거래가능
  - 예약중
  - 완료
- Responsive grid of listing cards.

Card content:
- Representative image at the top.
- Category badge.
- Status badge.
- Title.
- Price.
- Location.
- For room listings, show "교육장까지 약 850m" with a Teal Accent #14b8a6 highlight.

Visual direction:
- Background App Background #f8fafc.
- Cards on Surface #ffffff with Border #e2e8f0 outlines and minimal shadow.
- Primary action "글쓰기" in Primary Blue #2563eb.
- Selected filter in Primary Blue #2563eb with white text.
- Distance highlights and helpful chips in Teal Accent #14b8a6.
- Metadata in Muted Slate #64748b.
- Use compact 8px card radius.

Do not include:
- Large marketing hero.
- Map view.
- Bottom mobile tab bar unless needed for responsive mobile.
```

## 3. 게시글 등록 화면

```txt
Design the post creation screen for "싸피릴레이".

Purpose:
Users create a handoff listing for a studio room, household item, or textbook.

Layout:
- Top navigation consistent with the app.
- Page title: "게시글 등록".
- Single-column form on desktop with grouped sections.
- Keep form dense but readable.

Fields:
- 카테고리 dropdown or segmented control: 원룸 인수, 생활물품, 교재.
- 제목.
- 가격.
- 위치.
- 설명 textarea.
- 이미지 업로드 area with up to 3 image preview slots.

When category is "원룸 인수", show an additional room information section:
- 주소 input.
- "주소 확인" button.
- Distance preview: "SSAFY 구미 교육장까지 약 850m".
- 상세 주소.
- 입주 가능일.
- 보증금.
- 월세.
- 관리비.
- 포함 옵션 input with chips: 책상, 의자, 전자레인지.

Visual direction:
- App Background #f8fafc page background.
- Form surface Surface #ffffff with Border #e2e8f0 outlines.
- Section headings in Ink #111827.
- Address confirmation and distance area accented with Teal Accent #14b8a6.
- Primary submit button "등록하기" in Primary Blue #2563eb.
- Secondary button "주소 확인" as an outlined or soft-filled Primary Blue action.
- Helper text and labels in Muted Slate #64748b.

Do not include:
- Payment fields.
- Contract upload.
- Real identity verification.
- Map canvas.
```

## 4. 원룸 등록 확인 모달

```txt
Design a confirmation modal for registering a studio room handoff listing in "싸피릴레이".

Modal title:
"원룸 인수 등록 전 확인이 필요해요."

Body text:
"임대차 계약에 따라 제3자에게 방을 인도하거나 승계하려면 집주인 또는 관리자의 사전 동의가 필요할 수 있습니다. 집주인/관리자에게 양도 가능 여부를 확인했나요?"

Buttons:
- Secondary: "아직 확인 전"
- Primary: "확인했어요"

Layout:
- Dimmed overlay.
- Compact centered modal with 8px radius.
- Use a clear warning/info icon, but keep it calm rather than alarming.
- Body text should be readable and not cramped.

Visual direction:
- Modal background white.
- Primary button in Primary Blue #2563eb.
- Secondary button with App Background #f8fafc background, Border #e2e8f0 outline, and Muted Slate #64748b text.
- Use Amber Notice #f59e0b for the info icon background or notice accent.

Important:
Do not use wording that implies legal verification, such as "검증 완료", "안전 매물", or "계약 가능 보장".
```

## 5. 게시글 상세 화면

```txt
Design the post detail screen for "싸피릴레이".

Purpose:
Users review listing details and either inquire via 1:1 chat or update status if they are the author.

Layout:
- Top navigation consistent with the app.
- Image gallery at the top with one large image and two smaller thumbnails, or a clean responsive image grid.
- Main content area below:
  - Category badge.
  - Status badge.
  - Title.
  - Price.
  - Location.
  - Author nickname.
  - Description.

For room listings, include a highlighted room information panel:
- Badge: "작성자 확인 완료".
- Caution text: "작성자가 집주인/관리자 확인을 완료했다고 표시한 게시글입니다. 계약 조건은 직접 재확인하세요."
- SSAFY 구미 교육장까지 거리.
- 입주 가능일.
- 보증금.
- 월세.
- 관리비.
- 포함 옵션 chips.

Actions:
- If viewer is not the author: primary button "문의하기" with chat icon.
- If viewer is the author: status buttons "거래가능", "예약중", "완료".

Visual direction:
- App Background #f8fafc background.
- Detail content on a clean Surface #ffffff area with subtle Border #e2e8f0 dividers.
- Important headings in Ink #111827 and primary action in Primary Blue #2563eb.
- Room information panel with a soft Teal Accent #14b8a6 tint and Amber Notice #f59e0b for caution copy.
- Secondary metadata in Muted Slate #64748b.
- Status badge can use Primary Blue #2563eb or Teal Accent #14b8a6 depending on state.

Do not include:
- Reviews.
- Payment.
- Legal guarantee language.
- Large unrelated decorative artwork.
```

## 6. 채팅방 목록 화면

```txt
Design the chat room list screen for "싸피릴레이".

Purpose:
Users see all 1:1 inquiry conversations related to handoff listings.

Layout:
- Top navigation consistent with the app.
- Page title: "채팅".
- Vertical list of chat room rows.

Each chat row:
- Small listing thumbnail.
- Listing title.
- Other user's nickname.
- Listing status badge.
- Last message preview.
- Last message time.

Empty state:
- Text: "아직 문의한 게시글이 없습니다."
- Keep empty state simple, no large illustration.

Visual direction:
- App Background #f8fafc page background.
- Chat rows Surface #ffffff with Border #e2e8f0 outline and 8px radius.
- Listing status badge in Primary Blue #2563eb or Teal Accent #14b8a6 depending on state.
- Names and titles in Ink #111827.
- Last message preview in Muted Slate #64748b.

Do not include:
- Group chat.
- Notification settings.
- Read receipts.
- Voice/video call actions.
```

## 7. 채팅 상세 화면

```txt
Design the 1:1 chat detail screen for "싸피릴레이".

Purpose:
Buyer and seller discuss a specific handoff listing.

Layout:
- Top navigation consistent with the app.
- Header area with listing summary:
  - Thumbnail.
  - Listing title.
  - Status badge.
  - Other user's nickname.
- Message area with chronological bubbles.
- Input bar fixed at the bottom of the chat area:
  - Text input placeholder: "메시지를 입력하세요".
  - Send icon button.

Message bubble style:
- My messages aligned right with Primary Blue #2563eb background and white text.
- Other user's messages aligned left with Surface #ffffff or a soft Teal Accent #14b8a6 tint and Ink #111827 text.
- Time metadata in Muted Slate #64748b.

Visual direction:
- Practical messenger-style layout.
- No excessive decoration.
- Keep touch targets comfortable for mobile.
- Use Teal Accent #14b8a6 for secondary highlights.

Do not include:
- Read receipts.
- Image messages.
- Voice messages.
- Emoji picker.
- Real-time online status.
```

## 8. 모바일 반응형 묶음 프롬프트

```txt
Create responsive mobile variants for the "싸피릴레이" Korean SSAFY handoff marketplace screens.

Include mobile layouts for:
- Login
- Post list
- Post creation
- Post detail
- Chat list
- Chat detail

Mobile requirements:
- Single-column layout.
- Top navigation should collapse cleanly without text overflow.
- Post cards should be full-width.
- Form fields should have comfortable touch targets.
- Image upload previews should fit in a 3-column row or horizontal scroll.
- Chat input should remain visible at the bottom.
- Korean text must not overflow buttons, cards, badges, or form fields.

Use the exact same palette:
- App Background #f8fafc
- Surface #ffffff
- Ink #111827
- Muted Slate #64748b
- Border #e2e8f0
- Primary Blue #2563eb
- Teal Accent #14b8a6
- Amber Notice #f59e0b

Keep the interface practical, crisp, modern, and trust-focused.
```
