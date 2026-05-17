import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Plus,
  Send,
  Smile,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, type ChatRoom, type Message, type PostDetail } from '../api';
import {
  formatMessageDateDivider,
  formatMessageTime,
  formatRoomPriceLine,
  statusBadgeClass,
  statusLabel,
} from '../format';
import { getCurrentUserId } from '../session';

const PLACEHOLDER_THUMB =
  'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=200&q=80';

const CHAT_EMOJIS = [
  '😀', '😁', '😂', '🤣', '😊', '😍', '🥰', '😘',
  '😎', '🤔', '😅', '😭', '😤', '😱', '🙏', '👍',
  '👏', '🙌', '💪', '❤️', '🔥', '✨', '👋', '🎉',
  '🏠', '🔑', '💰', '📍', '📷', '✅', '❓', '💬',
];

export function ChatRoomPage() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [content, setContent] = useState('');
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const emojiPanelRef = useRef<HTMLDivElement>(null);
  const emojiButtonRef = useRef<HTMLButtonElement>(null);
  const queryClient = useQueryClient();
  const currentUserId = getCurrentUserId();

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!emojiOpen) return;
    function handlePointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target as Node;
      if (
        emojiPanelRef.current?.contains(target) ||
        emojiButtonRef.current?.contains(target)
      ) {
        return;
      }
      setEmojiOpen(false);
    }
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [emojiOpen]);

  const { data: rooms = [] } = useQuery({
    queryKey: ['chatrooms'],
    queryFn: async () => (await api.get<ChatRoom[]>('/chatrooms')).data,
  });

  const room = rooms.find((item: ChatRoom) => item.id === Number(roomId));

  const { data: messages = [] } = useQuery({
    queryKey: ['messages', roomId],
    queryFn: async () => (await api.get<Message[]>(`/chatrooms/${roomId}/messages`)).data,
    enabled: Boolean(roomId),
  });

  useEffect(() => {
    if (roomId) {
      api.patch(`/chatrooms/${roomId}/messages/read`).catch(console.error);
    }
  }, [roomId]);


  useEffect(() => {
    if (!roomId) return;

    const wsUrl = `ws://localhost:8000/api/chatrooms/${roomId}/ws`; 
    const ws = new WebSocket(wsUrl);

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      // 🌟 상대방이 내 메시지를 읽었다는 웹소켓 이벤트를 받은 경우
      if (data.type === 'READ_RECEIPT') {
        queryClient.setQueryData(['messages', roomId], (oldMessages: Message[] | undefined) => {
          if (!oldMessages) return oldMessages;
          // 내가 보낸 메시지들을 모두 '읽음(is_read: true)'으로 업데이트
          return oldMessages.map((msg) => 
            msg.sender_id !== data.reader_id ? { ...msg, is_read: true } : msg
          );
        });
        return; // 읽음 처리 신호이므로 아래 새 메시지 추가 로직은 타지 않음
      }

      // 일반 새 메시지 수신인 경우
      const newMessage: Message = data;
      
      // 내가 보낸 메시지가 아닌 새 메시지가 들어왔는데 현재 채팅방을 보고 있다면 즉시 다시 읽음 처리
      if (newMessage.sender_id !== currentUserId) {
        api.patch(`/chatrooms/${roomId}/messages/read`).catch(console.error);
      }

      queryClient.setQueryData(['messages', roomId], (oldMessages: Message[] | undefined) => {
        if (!oldMessages) return [newMessage];
        const isDuplicate = oldMessages.some((msg) => msg.id === newMessage.id);
        if (isDuplicate) return oldMessages;
        return [...oldMessages, newMessage];
      });

      queryClient.invalidateQueries({ queryKey: ['chatrooms'] });
    };

    return () => ws.close();
  }, [roomId, queryClient, currentUserId]);

  const { data: post } = useQuery({
    queryKey: ['post', room?.post.id],
    queryFn: async () => (await api.get<PostDetail>(`/posts/${room!.post.id}`)).data,
    enabled: Boolean(room?.post.id),
  });

  const mutation = useMutation({
    mutationFn: async () => (await api.post<Message>(`/chatrooms/${roomId}/messages`, { content })).data,
    onSuccess: () => {
      setContent('');
      //queryClient.invalidateQueries({ queryKey: ['messages', roomId] });
      //queryClient.invalidateQueries({ queryKey: ['chatrooms'] });
    },
  });

  const groupedMessages = useMemo(() => groupMessagesByDate(messages), [messages]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!content.trim()) return;
    mutation.mutate();
  }

  function insertEmoji(emoji: string) {
    setContent((prev) => `${prev}${emoji}`);
    inputRef.current?.focus();
  }

  function showAttachToast() {
    setEmojiOpen(false);
    setToast('이미지 전송은 준비 중입니다. 텍스트 메시지만 보낼 수 있어요.');
  }

  if (!room) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8fafc] text-[#64748b]">
        채팅방을 불러오는 중입니다.
      </main>
    );
  }

  const priceLabel = post ? formatListingPrice(post) : '가격 정보 없음';

  return (
    <main className="relative flex min-h-screen flex-col bg-[#f0f2f5]">
      {toast && (
        <div
          className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 md:bottom-28"
          role="status"
        >
          <p className="max-w-sm rounded-full bg-[#111827]/90 px-4 py-2.5 text-center text-sm font-medium text-white shadow-lg">
            {toast}
          </p>
        </div>
      )}
      <header className="shrink-0 bg-[#2563eb] text-white">
        <div className="flex h-14 items-center gap-3 px-3 md:mx-auto md:h-16 md:max-w-[720px] md:px-4">
          <button
            aria-label="뒤로 가기"
            className="flex size-10 items-center justify-center rounded-md hover:bg-white/10"
            onClick={() => navigate('/chats')}
            type="button"
          >
            <ChevronLeft aria-hidden="true" className="size-6" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-bold md:text-lg">{room.other_user.nickname}</p>
            <p className="truncate text-xs text-white/80 md:text-sm">매물 문의 채팅</p>
          </div>
          <button
            aria-label="더보기"
            className="flex size-10 items-center justify-center rounded-md hover:bg-white/10"
            type="button"
          >
            <MoreVertical aria-hidden="true" className="size-5" />
          </button>
        </div>
      </header>

      <Link
        className="shrink-0 border-b border-[#e2e8f0] bg-white px-3 py-3 transition hover:bg-[#f8fafc] md:mx-auto md:max-w-[720px] md:rounded-b-lg md:border-x"
        to={`/posts/${room.post.id}`}
      >
        <div className="flex items-center gap-3">
          <img
            alt=""
            className="size-14 shrink-0 rounded-lg object-cover bg-[#e2e8f0] md:size-16"
            src={room.post.thumbnail_url ?? PLACEHOLDER_THUMB}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold md:text-xs ${statusBadgeClass(room.post.status)}`}
              >
                {statusLabel(room.post.status)}
              </span>
              <p className="truncate text-sm font-bold text-[#111827] md:text-base">{room.post.title}</p>
            </div>
            <p className="mt-1 text-sm font-semibold text-[#2563eb] md:text-base">{priceLabel}</p>
          </div>
          <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-[#94a3b8]" />
        </div>
      </Link>

      <div className="flex min-h-0 flex-1 flex-col md:mx-auto md:w-full md:max-w-[720px]">
        <div className="flex-1 space-y-4 overflow-y-auto px-3 py-4 md:px-4">
          {groupedMessages.length === 0 && (
            <p className="text-center text-sm text-[#64748b]">첫 메시지를 내보세요.</p>
          )}
          {groupedMessages.map((group) => (
            <div key={group.dateKey}>
              <div className="my-4 flex justify-center">
                <span className="rounded-full bg-[#e2e8f0] px-3 py-1 text-xs font-medium text-[#64748b]">
                  {formatMessageDateDivider(group.dateKey)}
                </span>
              </div>
              <div className="space-y-3">
                {group.messages.map((message) => {
                  const mine = message.sender_id === currentUserId;
                  return (
                    <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      {!mine && (
                        <div className="mr-2 flex size-8 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-sm font-bold text-[#2563eb]">
                          {room.other_user.nickname.slice(0, 1)}
                        </div>
                      )}
                      <div className={`max-w-[78%] ${mine ? 'items-end' : 'items-start'} flex flex-col`}>
                        <div
                          className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm md:text-base ${
                            mine
                              ? 'rounded-br-md bg-[#2563eb] text-white'
                              : 'rounded-bl-md border border-[#e2e8f0] bg-white text-[#111827]'
                          }`}
                        >
                          {message.content}
                        </div>
                        <div
                          className={`mt-1 flex items-center gap-1.5 text-[11px] text-[#64748b] md:text-xs ${
                            mine ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          {mine && message.is_read && <span>읽음</span>}
                          <span>{formatMessageTime(message.created_at)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <form
          className="relative shrink-0 border-t border-[#e2e8f0] bg-white px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:rounded-b-xl"
          onSubmit={submit}
        >
          {emojiOpen && (
            <div
              ref={emojiPanelRef}
              className="absolute bottom-full left-0 right-0 z-20 mb-1 max-h-52 overflow-y-auto rounded-t-xl border border-[#e2e8f0] bg-white p-3 shadow-lg"
            >
              <p className="mb-2 text-xs font-semibold text-[#64748b]">이모티콘</p>
              <div className="grid grid-cols-8 gap-1">
                {CHAT_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    className="flex size-9 items-center justify-center rounded-lg text-xl transition hover:bg-[#f1f5f9] active:bg-[#e2e8f0]"
                    onClick={() => insertEmoji(emoji)}
                    type="button"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="flex items-center gap-2">
            <button
              aria-label="첨부"
              className="flex size-10 shrink-0 items-center justify-center rounded-full text-[#64748b] hover:bg-[#f1f5f9]"
              onClick={showAttachToast}
              type="button"
            >
              <Plus aria-hidden="true" className="size-5" />
            </button>
            <div className="relative min-w-0 flex-1">
              <label className="sr-only" htmlFor="chat-message-input">
                메시지 입력
              </label>
              <input
                ref={inputRef}
                className="w-full rounded-full border border-[#e2e8f0] bg-[#f1f5f9] px-4 py-2.5 pr-10 text-sm text-[#111827] outline-none transition focus:border-[#2563eb] focus:bg-white focus:ring-2 focus:ring-[#2563eb]/15 md:py-3 md:text-base"
                id="chat-message-input"
                onChange={(event) => setContent(event.target.value)}
                placeholder="메시지를 입력하세요..."
                value={content}
              />
              <button
                ref={emojiButtonRef}
                aria-expanded={emojiOpen}
                aria-label={emojiOpen ? '이모티콘 닫기' : '이모티콘 열기'}
                className={`absolute right-1 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full transition ${
                  emojiOpen ? 'bg-[#dbeafe] text-[#2563eb]' : 'text-[#94a3b8] hover:bg-[#f1f5f9] hover:text-[#64748b]'
                }`}
                onClick={() => setEmojiOpen((open) => !open)}
                type="button"
              >
                <Smile aria-hidden="true" className="size-5" />
              </button>
            </div>
            <button
              aria-label="전송"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#2563eb] text-white shadow-sm transition hover:bg-[#1d4ed8] disabled:bg-[#93c5fd]"
              disabled={!content.trim() || mutation.isPending}
              type="submit"
            >
              <Send aria-hidden="true" className="size-5" />
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

function formatListingPrice(post: PostDetail) {
  if (post.category === 'ROOM' && post.monthly_rent != null) {
    return `월 ${Math.round(post.monthly_rent / 10000)}만원`;
  }
  return formatRoomPriceLine(post);
}

function groupMessagesByDate(messages: Message[]) {
  const groups: { dateKey: string; messages: Message[] }[] = [];
  for (const message of messages) {
    const dateKey = message.created_at.slice(0, 10);
    const last = groups[groups.length - 1];
    if (!last || last.dateKey !== dateKey) {
      groups.push({ dateKey, messages: [message] });
    } else {
      last.messages.push(message);
    }
  }
  return groups;
}
