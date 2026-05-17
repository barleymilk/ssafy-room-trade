export function formatMoney(value: number | null | undefined) {
  if (value == null) return '-';
  if (value === 0) return '무료';
  return `${value.toLocaleString('ko-KR')}원`;
}

export function formatDistance(meters: number | null | undefined) {
  if (meters == null) return '';
  if (meters < 1000) return `약 ${meters.toLocaleString('ko-KR')}m`;
  return `약 ${(meters / 1000).toFixed(1)}km`;
}

export function categoryLabel(category: string) {
  return {
    ROOM: '원룸 인수',
    ITEM: '생활물품',
    BOOK: '교재',
  }[category] ?? category;
}

export function statusLabel(status: string) {
  return {
    AVAILABLE: '거래가능',
    RESERVED: '예약중',
    DONE: '완료',
  }[status] ?? status;
}

export function formatManwon(value: number | null | undefined) {
  if (value == null) return '-';
  return Math.round(value / 10000).toLocaleString('ko-KR');
}

export function formatRoomPriceLine(post: {
  category: string;
  price: number;
  deposit?: number | null;
  monthly_rent?: number | null;
}) {
  if (post.category === 'ROOM' && (post.deposit != null || post.monthly_rent != null)) {
    return `보증금 ${formatManwon(post.deposit)} / 월 ${formatManwon(post.monthly_rent)}`;
  }
  return formatMoney(post.price);
}

export function formatPostDate(iso: string) {
  const date = new Date(iso);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `등록일 ${year}.${month}.${day}`;
}

export function detailCategoryBadge(category: string) {
  if (category === 'ROOM') return { label: '원룸', className: 'bg-[#dbeafe] text-[#0b55d9]' };
  if (category === 'ITEM') return { label: '생활물품', className: 'bg-[#dbeafe] text-[#0b55d9]' };
  return { label: '교재', className: 'bg-[#dbeafe] text-[#0b55d9]' };
}

export function statusBadgeClass(status: string) {
  if (status === 'AVAILABLE') return 'bg-[#ccfbf1] text-[#0f766e]';
  if (status === 'RESERVED') return 'bg-[#fef3c7] text-[#92400e]';
  return 'bg-[#f1f5f9] text-[#64748b]';
}

export function formatMessageDateDivider(iso: string) {
  const date = new Date(iso);
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
}

export function formatMessageTime(iso: string) {
  const date = new Date(iso);
  return date.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit', hour12: true });
}

export function formatChatTime(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMessageDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((startOfToday.getTime() - startOfMessageDay.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return date.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit', hour12: true });
  }
  if (diffDays === 1) return '어제';
  if (diffDays < 7) return `${diffDays}일 전`;
  return date.toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' });
}

