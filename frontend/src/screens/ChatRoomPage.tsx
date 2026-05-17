import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Send } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, type Message } from '../api';
import { getCurrentUserId } from '../session';

export function ChatRoomPage() {
  const { roomId } = useParams();
  const [content, setContent] = useState('');
  const queryClient = useQueryClient();
  const currentUserId = getCurrentUserId();

  const { data = [] } = useQuery({
    queryKey: ['messages', roomId],
    queryFn: async () => (await api.get<Message[]>(`/chatrooms/${roomId}/messages`)).data,
    enabled: Boolean(roomId),
  });

  const mutation = useMutation({
    mutationFn: async () => (await api.post<Message>(`/chatrooms/${roomId}/messages`, { content })).data,
    onSuccess: () => {
      setContent('');
      queryClient.invalidateQueries({ queryKey: ['messages', roomId] });
    },
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!content.trim()) return;
    mutation.mutate();
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-65px)] max-w-3xl flex-col px-4 py-6">
      <h1 className="text-2xl font-bold">1:1 문의</h1>
      <div className="mt-4 flex-1 rounded-lg bg-white p-4 shadow-sm">
        <div className="grid gap-3">
          {data.map((message) => {
            const mine = message.sender_id === currentUserId;
            return (
              <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] rounded-lg px-4 py-2 ${mine ? 'bg-emerald-700 text-white' : 'bg-stone-100'}`}>
                  {message.content}
                </div>
              </div>
            );
          })}
          {data.length === 0 && <p className="text-stone-500">첫 메시지를 보내보세요.</p>}
        </div>
      </div>
      <form className="mt-3 flex gap-2" onSubmit={submit}>
        <input
          className="flex-1 rounded-md border bg-white px-3 py-3"
          onChange={(event) => setContent(event.target.value)}
          placeholder="메시지를 입력하세요"
          value={content}
        />
        <button className="rounded-md bg-emerald-700 px-4 py-3 text-white" type="submit">
          <Send className="size-5" />
        </button>
      </form>
    </main>
  );
}

