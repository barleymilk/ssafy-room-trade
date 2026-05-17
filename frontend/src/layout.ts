/** 목록(/posts) 화면 기준 공통 레이아웃 토큰 */

export const PAGE_MAIN =
  'min-h-[calc(100vh-121px)] bg-[#f8fafc] px-3 py-3 text-[#111827] md:mx-auto md:min-h-[calc(100vh-93px)] md:max-w-[1280px] md:px-12 md:py-16 lg:px-16 xl:px-20';

export const PAGE_DESKTOP_TITLE =
  'hidden font-extrabold tracking-normal text-[#111827] md:block md:text-5xl';

export const PAGE_LEAD = 'mt-1 text-sm text-[#64748b] md:mt-5 md:text-2xl';

export const CARD_GRID = 'mt-3 grid gap-3 md:mt-10 md:grid-cols-3 md:gap-8';

export const LIST_STACK = 'mt-3 space-y-3 md:mt-10 md:space-y-4';

export const CARD_SURFACE =
  'overflow-hidden rounded-lg border border-[#cbd5e1] bg-white shadow-sm';

export const FAB_NEW_POST =
  'fixed bottom-20 right-4 z-30 flex size-14 items-center justify-center rounded-full bg-[#2563eb] text-white shadow-lg shadow-[#2563eb]/30 transition hover:bg-[#1d4ed8] md:bottom-8 md:right-8 md:size-[72px]';

export const SUBPAGE_HEADER =
  'sticky top-0 z-20 border-b border-[#cbd5e1] bg-[#f8fafc]/95 backdrop-blur';

export const SUBPAGE_HEADER_INNER =
  'mx-auto flex h-14 max-w-[1280px] items-center justify-between px-4 md:h-16 md:px-12 lg:px-16 xl:px-20';

export const FORM_PAGE_HEADER_INNER =
  'mx-auto flex h-14 max-w-[860px] items-center justify-between px-4 md:h-16';

export const MOBILE_BOTTOM_NAV =
  'fixed inset-x-0 bottom-0 z-40 border-t border-[#cbd5e1] bg-white px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(15,23,42,0.08)] sm:hidden';

export const MOBILE_STICKY_FOOTER =
  'fixed inset-x-0 bottom-0 z-30 border-t border-[#cbd5e1] bg-[#f8fafc]/95 px-4 py-3 backdrop-blur';
