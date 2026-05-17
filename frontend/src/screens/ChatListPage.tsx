import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api, type ChatRoom } from '../api';
import { statusLabel } from '../format';

export function ChatListPage() {
  const { data = [], isLoading } = useQuery({
    queryKey: ['chatrooms'],
    queryFn: async () => (await api.get<ChatRoom[]>('/chatrooms')).data,
  });

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold">채팅</h1>
      {isLoading && <p className="mt-6">채팅방을 불러오는 중입니다.</p>}
      {!isLoading && data.length === 0 && <p className="mt-6">아직 문의한 게시글이 없습니다.</p>}
      <div className="mt-6 grid gap-3">
        {data.map((room) => (
          <Link key={room.id} className="flex gap-3 rounded-lg border bg-white p-4 shadow-sm" to={`/chats/${room.id}`}>
            <div className="size-16 overflow-hidden rounded bg-stone-200">
              {room.post.thumbnail_url && <img className="h-full w-full object-cover" src={room.post.thumbnail_url} alt="" />}
            </div>
            <div>
              <p className="font-semibold">{room.post.title}</p>
              <p className="text-sm text-stone-600">
                {room.other_user.nickname} · {statusLabel(room.post.status)}
              </p>
              <p className="mt-1 text-sm text-stone-700">{room.last_message?.content ?? '아직 메시지가 없습니다.'}</p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}

