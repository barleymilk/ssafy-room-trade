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

