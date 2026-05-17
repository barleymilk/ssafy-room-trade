# 화면별 디자인 생성 프롬프트

Google Stitch 또는 Figma AI에 각 화면별로 입력할 수 있는 프롬프트다.

## 공통 디자인 지침

모든 화면 프롬프트에 아래 디자인 시스템을 함께 적용한다.

```txt
Create a clean, modern, production-ready Korean responsive web app UI for "싸피릴레이", a SSAFY student handoff marketplace.
Use a practical marketplace interface for repeated daily use: crisp spacing, clear hierarchy, high contrast, restrained visual polish, and compact information density.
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
- Use Primary Blue for primary navigation, primary buttons, selected controls, and floating action buttons.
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
- Use realistic image placeholders for rooms, desks, books, and household items.
- Prioritize clarity, scanability, trust, and a contemporary SaaS marketplace feel.

Responsive behavior:
- Design every screen for desktop and mobile.
- Desktop should use a centered max-width app layout or dashboard layout with clear content columns.
- Mobile should use a single-column layout with 16px page padding and comfortable 44px+ touch targets.
- Korean text must not overflow buttons, cards, badges, chips, inputs, or navigation.
- Use top-level bottom navigation only on main browsing screens: 게시글 목록, 채팅 목록, 찜 목록, 내 정보.
- Do not use bottom navigation on login, post creation, post detail, chat detail, modal, or focused task screens.
```

## 1. 로그인 화면

```txt
Design the responsive login screen for "싸피릴레이", a Korean SSAFY student handoff marketplace.

Context:
Users log in with MVP mock account data. Show email and password inputs already filled with mock values so the prototype feels ready to use.

Layout:
- Centered compact login panel on an App Background #f8fafc page.
- Top area with app name "싸피릴레이" and short subtitle "SSAFY 학생을 위한 양도 마켓플레이스".
- Email input labeled "이메일" with value "ssafy@example.com".
- Password input labeled "비밀번호" with masked mock value.
- Primary button: "로그인".
- Secondary text links: "비밀번호 찾기" and "회원가입".
- Add a small subdued community banner or trust message below the form, not a large hero illustration.

Visual direction:
- Form panel on Surface #ffffff with Border #e2e8f0 and 8px radius.
- Primary button in Primary Blue #2563eb.
- Labels and helper text in Muted Slate #64748b.
- App name in Ink #111827 or Primary Blue #2563eb.

Responsive behavior:
- Desktop: login panel should stay compact and centered, around 360-420px wide.
- Mobile: panel should fill available width with 16px side padding and no horizontal overflow.

Do not include:
- Social login buttons
- Real identity verification
- Decorative hero illustration
- Long onboarding text
- Bottom navigation
```

## 2. 게시글 목록 화면

```txt
Design the responsive post listing screen for "싸피릴레이", a Korean SSAFY student marketplace for handing off studio rooms, household items, and textbooks.

Layout:
- Top navigation bar with app name on the left.
- Right side actions: search icon, notification icon, chat icon, and current user.
- Page title: "구미 생활 인수인계".
- Short supporting text: "원룸, 생활물품, 교재를 SSAFY 교육생끼리 이어받습니다."
- Category filter segmented controls with exactly these labels:
  - 전체
  - 원룸
  - 생활물품
  - 교재
- Optional status filter:
  - 거래가능
  - 예약중
  - 완료
- Responsive grid or list of listing cards.
- Add a prominent circular floating action button in the lower right with a plus icon. It creates a new post.

Card content:
- Representative image.
- Category badge.
- Status badge.
- Title.
- Price.
- Location.
- Heart icon button for saving.
- For room listings, show "교육장까지 약 850m" with a Teal Accent #14b8a6 distance chip.

Visual direction:
- Background App Background #f8fafc.
- Cards on Surface #ffffff with Border #e2e8f0 outlines and minimal shadow.
- Selected filter in Primary Blue #2563eb with white text.
- Floating plus button should be circular, visually prominent, Primary Blue #2563eb, and clearly tappable.
- Metadata in Muted Slate #64748b.
- Use compact 8px card radius.

Responsive behavior:
- Desktop: use a multi-column grid with consistent image ratios.
- Mobile: use a vertical list with compact horizontal cards or full-width cards.
- Mobile may show bottom navigation with 홈, 채팅, 찜, 내 정보.
- Floating plus button must not cover card text or bottom navigation.

Do not include:
- Large marketing hero
- Map view
- Extra category labels such as "전공책", "기타", or "생활용품"
```

## 3. 게시글 등록 화면

```txt
Design the responsive post creation screen for "싸피릴레이".

Purpose:
Users create a handoff listing for a studio room, household item, or textbook.

Layout:
- Top navigation with a back button, screen title "게시글 등록", and optional temporary save action.
- Single-column form with grouped sections.
- Keep form dense but readable.
- Do not show bottom navigation because this is a focused task screen.

Fields:
- 카테고리 dropdown or segmented control with exactly these labels: 원룸, 생활물품, 교재.
- 제목.
- 가격.
- 위치.
- 설명 textarea.
- 이미지 업로드 area with up to 5 image preview slots.
- Show image count as "0/5", "1/5", etc.

When category is "원룸", show an additional room information section:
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
- Form sections on Surface #ffffff with Border #e2e8f0 outlines.
- Section headings in Ink #111827.
- Address confirmation and distance preview should use a slim Teal Accent #14b8a6 chip or inline notice.
- Primary submit button "등록하기" in Primary Blue #2563eb.
- Secondary button "주소 확인" as an outlined or soft-filled Primary Blue action.
- Helper text and labels in Muted Slate #64748b.

Responsive behavior:
- Desktop: form width should be around 720-860px and centered.
- Mobile: form should be single-column with sticky bottom submit button if helpful.
- Image preview slots should wrap cleanly; on mobile use a 5-slot horizontal scroll or compact grid without overflow.

Do not include:
- Payment fields
- Contract upload
- Real identity verification
- Map canvas
- Bottom navigation
```

## 4. 원룸 등록 확인 모달

```txt
Design a responsive confirmation modal for registering a studio room handoff listing in "싸피릴레이".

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
- Modal background Surface #ffffff.
- Primary button in Primary Blue #2563eb.
- Secondary button with App Background #f8fafc background, Border #e2e8f0 outline, and Muted Slate #64748b text.
- Use Amber Notice #f59e0b for the info icon background or notice accent.

Responsive behavior:
- Desktop: modal width around 420-520px.
- Mobile: modal should fit within 16px side margins and buttons can stack if needed.

Important:
Do not use wording that implies legal verification, such as "검증 완료", "안전 매물", or "계약 가능 보장".
```

## 5. 주소 확인 모달

```txt
Design a responsive address confirmation modal for the room listing flow in "싸피릴레이".

Purpose:
Users confirm a room address and see the approximate distance to SSAFY 구미 교육장 before registering a room handoff listing.

Layout:
- Modal title: "주소를 확인해주세요".
- Address search/input field with example value "경북 구미시 인동중앙로".
- Result preview area:
  - Confirmed address.
  - Distance chip: "교육장까지 약 850m".
  - Helper copy: "거리는 참고용이며 실제 이동 시간은 달라질 수 있습니다."
- Buttons:
  - Secondary: "다시 입력"
  - Primary: "이 주소 사용"

Visual direction:
- Modal background Surface #ffffff.
- Distance chip in Teal Accent #14b8a6.
- Helper copy in Muted Slate #64748b.
- Primary action in Primary Blue #2563eb.
- Keep the result area as a simple bordered panel, not a map.

Responsive behavior:
- Desktop: compact modal.
- Mobile: full-width within 16px margins with stacked controls if needed.

Do not include:
- Map canvas
- Exact route navigation
- Legal or contract guarantee language
```

## 6. 게시글 상세 화면

```txt
Design the responsive post detail screen for "싸피릴레이".

Purpose:
Users review listing details and either inquire via 1:1 chat or update status if they are the author.

Layout:
- Top navigation with a back button, app name or title, share icon, and more menu.
- Do not show bottom navigation because this is a focused detail screen.
- Image gallery at the top with one large image and smaller thumbnails, or a clean responsive image carousel.
- Main content area:
  - Category badge.
  - Status badge.
  - Title.
  - Price.
  - Location.
  - Author nickname.
  - Description.

For room listings, include a compact room information card:
- Use white Surface #ffffff as the main card background.
- At the top of the card, show a small chip: "작성자 확인 완료".
- Caution text: "작성자가 집주인/관리자 확인을 완료했다고 표시한 게시글입니다. 계약 조건은 직접 재확인하세요."
- Use thin tint areas or chips rather than a large filled blue panel.
- Show room details as compact rows or chips:
  - SSAFY 구미 교육장까지 거리.
  - 입주 가능일.
  - 보증금.
  - 월세.
  - 관리비.
  - 포함 옵션 chips.

Actions:
- If viewer is not the author: sticky primary button "문의하기" with chat icon and a secondary heart icon button.
- If viewer is the author: status buttons "거래가능", "예약중", "완료".

Visual direction:
- App Background #f8fafc background.
- Detail content on clean Surface #ffffff sections with subtle Border #e2e8f0 dividers.
- Important headings in Ink #111827 and primary action in Primary Blue #2563eb.
- Room information card should feel light: white card, thin Teal Accent #14b8a6 distance chip, small Amber Notice #f59e0b caution accent.
- Secondary metadata in Muted Slate #64748b.

Responsive behavior:
- Desktop: use a two-column layout if space allows, with gallery on the left and listing summary/actions on the right.
- Mobile: use single-column layout with sticky bottom action bar.
- Images must preserve aspect ratio and not crop important room or product details.

Do not include:
- Reviews
- Payment
- Legal guarantee language
- Large unrelated decorative artwork
- Bottom navigation
```

## 7. 채팅방 목록 화면

```txt
Design the responsive chat room list screen for "싸피릴레이".

Purpose:
Users see all 1:1 inquiry conversations related to handoff listings.

Layout:
- Top navigation with app name, search icon, notification icon, and chat icon.
- Page title: "채팅".
- Vertical list of chat room rows.
- Include top-level bottom navigation on mobile: 홈, 채팅, 찜, 내 정보.

Each chat row:
- Small listing thumbnail.
- Listing title.
- Other user's nickname.
- Listing status badge.
- Last message preview.
- Last message time.
- Optional unread count badge.

Empty state:
- Text: "아직 문의한 게시글이 없습니다."
- Keep empty state simple, no large illustration.

Visual direction:
- App Background #f8fafc page background.
- Chat rows Surface #ffffff with Border #e2e8f0 outline and 8px radius.
- Listing status badge in Primary Blue #2563eb or Teal Accent #14b8a6 depending on state.
- Names and titles in Ink #111827.
- Last message preview in Muted Slate #64748b.

Responsive behavior:
- Desktop: list can sit in a centered content column or two-pane messenger layout placeholder.
- Mobile: list rows must be easy to tap and should not overflow with long Korean titles.

Do not include:
- Group chat
- Notification settings
- Read receipts
- Voice/video call actions
```

## 8. 채팅 상세 화면

```txt
Design the responsive 1:1 chat detail screen for "싸피릴레이".

Purpose:
Buyer and seller discuss a specific handoff listing.

Layout:
- Top navigation with back button, other user's nickname, and more menu.
- Do not show bottom navigation because this is a focused conversation screen.
- Header area with a compact listing summary card:
  - Thumbnail.
  - Listing title.
  - Status badge.
  - Price.
- Message area with chronological bubbles.
- Date divider.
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
- Listing summary should clarify the product context without becoming a large card.

Responsive behavior:
- Desktop: may use a centered phone-width chat column or two-pane chat layout.
- Mobile: input bar must remain visible at the bottom and not overlap messages.

Do not include:
- Read receipts
- Image messages
- Voice messages
- Emoji picker
- Real-time online status
- Bottom navigation
```

## 9. 찜 목록 화면

```txt
Design the responsive saved listings screen for "싸피릴레이".

Purpose:
Users review listings they saved with the heart icon.

Layout:
- Top navigation consistent with main browsing screens.
- Page title: "찜한 글".
- Optional category filter with exactly these labels:
  - 전체
  - 원룸
  - 생활물품
  - 교재
- List or grid of saved listing cards.
- Include top-level bottom navigation on mobile: 홈, 채팅, 찜, 내 정보.

Card content:
- Representative image.
- Category badge.
- Status badge.
- Title.
- Price.
- Location.
- Filled heart icon button.
- For room listings, distance chip such as "교육장까지 약 850m".

Empty state:
- Text: "아직 찜한 게시글이 없습니다."
- Secondary action: "게시글 둘러보기".

Visual direction:
- Use the same card style as the post listing screen.
- Filled heart should be visible but not overly decorative.
- Primary action in Primary Blue #2563eb.

Responsive behavior:
- Desktop: use a grid.
- Mobile: use a vertical list with comfortable tap targets.
```

## 10. 내 게시글 관리 화면

```txt
Design the responsive my listings management screen for "싸피릴레이".

Purpose:
Authors manage listings they created and update transaction status.

Layout:
- Top navigation consistent with account or management screens.
- Page title: "내 게시글 관리".
- Summary chips:
  - 전체
  - 거래가능
  - 예약중
  - 완료
- List of my listing management rows.

Each row:
- Listing thumbnail.
- Title.
- Category badge.
- Current status badge.
- Price.
- Last updated metadata.
- Quick status controls: "거래가능", "예약중", "완료".
- Secondary actions: "수정", "삭제".

Visual direction:
- Management rows on Surface #ffffff with Border #e2e8f0.
- Current status should be easy to scan.
- Destructive "삭제" should be subdued and not look like the primary action.

Responsive behavior:
- Desktop: rows can include inline status controls.
- Mobile: use compact row cards; status controls may wrap into segmented controls.
- Avoid horizontal scrolling.
```

## 11. 내 정보 화면

```txt
Design the responsive my profile screen for "싸피릴레이".

Purpose:
Users review their mock account, access their listings, saved listings, and basic app actions.

Layout:
- Top navigation consistent with main screens.
- Page title: "내 정보".
- Profile summary:
  - Avatar placeholder.
  - Nickname: "김싸피".
  - Campus/cohort: "구미 12기".
  - Email: "ssafy@example.com".
- Menu rows:
  - 내 게시글 관리
  - 찜한 글
  - 채팅
  - 로그아웃
- Include top-level bottom navigation on mobile: 홈, 채팅, 찜, 내 정보.

Visual direction:
- Profile summary on Surface #ffffff with Border #e2e8f0.
- Menu rows should feel like a clean settings list, not large marketing cards.
- Use Primary Blue #2563eb for active state and key icons.
- Use Muted Slate #64748b for metadata.

Responsive behavior:
- Desktop: profile and menu can sit in a centered account panel.
- Mobile: single-column settings list with comfortable row height.
```

## 12. 빈 상태 및 오류 상태 묶음

```txt
Design responsive empty and error states for "싸피릴레이".

Include states:
- No post listings: "아직 등록된 게시글이 없습니다."
- No search results: "검색 결과가 없습니다."
- No saved listings: "아직 찜한 게시글이 없습니다."
- No chats: "아직 문의한 게시글이 없습니다."
- Image upload failure: "이미지를 업로드하지 못했습니다."
- Address lookup failure: "주소를 확인하지 못했습니다."

Layout:
- Keep each state compact and useful.
- Use a simple icon, short title, one-line helper copy, and one clear action when appropriate.
- Example actions:
  - "게시글 등록하기"
  - "필터 초기화"
  - "다시 시도"

Visual direction:
- Use Surface #ffffff panels only when the state appears inside a list or form area.
- Icons may use Muted Slate #64748b or Teal Accent #14b8a6.
- Error accents may use Amber Notice #f59e0b.
- Avoid large illustrations.

Responsive behavior:
- Desktop and mobile states should remain centered within their content area.
- Text and action buttons must not overflow on mobile.
```

## 13. 이미지 상세 보기 화면

```txt
Design a responsive image detail viewer for "싸피릴레이".

Purpose:
Users tap a listing image to inspect room, item, or textbook photos in more detail.

Layout:
- Full-screen viewer overlay.
- Top bar with close/back button, image count such as "1/5", and optional more menu.
- Large image area with previous/next controls.
- Thumbnail strip if space allows.

Visual direction:
- Use a dark neutral overlay for image inspection.
- Keep controls minimal and clear.
- Do not obscure important image details.

Responsive behavior:
- Desktop: image should fit within viewport with thumbnails below or beside it.
- Mobile: image should support vertical viewport constraints, with controls reachable by thumb.

Do not include:
- Editing tools
- Filters
- Comments
```
