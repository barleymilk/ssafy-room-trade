import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusStatePreset } from '../components/StatusState';
import { api, type ChatRoom, type PostStatus } from '../api';
import { formatChatTime, statusBadgeClass, statusLabel } from '../format';

const PLACEHOLDER_THUMBNAILS = [
  'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1544947950-fa07a98df237?auto=format&fit=crop&w=200&q=80',
];

export function ChatListPage() {
  const { data = [], isLoading } = useQuery({
    queryKey: ['chatrooms'],
    queryFn: async () => (await api.get<ChatRoom[]>('/chatrooms')).data,
  });

  return (
    <main className="min-h-[calc(100vh-121px)] bg-[#f8fafc] px-3 py-4 text-[#111827] md:mx-auto md:min-h-[calc(100vh-93px)] md:max-w-[1280px] md:px-12 md:py-12 lg:px-16 xl:px-20">
      <header className="flex items-center justify-between gap-4 md:mb-8">
        <h1 className="text-3xl font-extrabold tracking-normal text-[#111827] md:text-5xl">채팅</h1>
        <button
          className="inline-flex items-center gap-2 rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-sm font-semibold text-[#64748b] transition hover:border-[#2563eb] hover:text-[#2563eb] md:px-4 md:py-2.5 md:text-base"
          type="button"
        >
          <SlidersHorizontal aria-hidden="true" className="size-4 md:size-5" />
          전체 보기
        </button>
      </header>

      {isLoading && <p className="mt-6 text-sm text-[#64748b] md:mt-10 md:text-base">채팅방을 불러오는 중입니다.</p>}
      {!isLoading && data.length === 0 && (
        <div className="mt-6 md:mt-10">
          <StatusStatePreset preset="noChats" />
        </div>
      )}

      <ul className="mt-4 space-y-3 md:mt-8 md:space-y-4">
        {data.map((room, index) => (
          <ChatRoomCard key={room.id} index={index} room={room} />
        ))}
      </ul>
    </main>
  );
}

function ChatRoomCard({ room, index }: { room: ChatRoom; index: number }) {
  const thumbnail = room.post.thumbnail_url ?? PLACEHOLDER_THUMBNAILS[index % PLACEHOLDER_THUMBNAILS.length];
  const preview = room.last_message?.content ?? '아직 메시지가 없습니다.';
  const timeLabel = room.last_message ? formatChatTime(room.last_message.created_at) : '';
  const unreadCount = mockUnreadCount(room.id);

  return (
    <li>
      <Link
        className="flex gap-3 rounded-lg border border-[#e2e8f0] bg-white p-3 shadow-sm transition hover:border-[#cbd5e1] hover:shadow-md md:gap-4 md:p-4"
        to={`/chats/${room.id}`}
      >
        <div className="size-[72px] shrink-0 overflow-hidden rounded-lg bg-[#e2e8f0] md:size-20">
          <img alt="" className="size-full object-cover" src={thumbnail} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <StatusBadge status={room.post.status} />
              <p className="truncate text-sm font-bold text-[#111827] md:text-base">{room.post.title}</p>
            </div>
            {timeLabel && (
              <span className="shrink-0 text-xs text-[#64748b] md:text-sm">{timeLabel}</span>
            )}
          </div>

          <p className="mt-2 truncate text-xs text-[#64748b] md:text-sm">
            <span className="font-medium text-[#475569]">{room.other_user.nickname}</span>
            <span className="mx-1.5 text-[#cbd5e1]">|</span>
            <span>{preview}</span>
          </p>
        </div>

        {unreadCount > 0 && (
          <div className="flex shrink-0 flex-col items-end justify-end pb-0.5">
            <span className="flex size-6 items-center justify-center rounded-full bg-[#2563eb] text-xs font-bold text-white md:size-7 md:text-sm">
              {unreadCount}
            </span>
          </div>
        )}
      </Link>
    </li>
  );
}

function StatusBadge({ status }: { status: PostStatus }) {
  return (
    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold md:text-xs ${statusBadgeClass(status)}`}>
      {statusLabel(status)}
    </span>
  );
}

/** API에 읽지 않음 수가 없어 목업 UI용 임시 값입니다. */
function mockUnreadCount(roomId: number) {
  const seed = roomId % 5;
  if (seed === 0) return 2;
  if (seed === 2) return 1;
  return 0;
}
