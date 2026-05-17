import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageCircle } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, type PostDetail, type PostStatus } from '../api';
import { categoryLabel, formatDistance, formatMoney, statusLabel } from '../format';
import { getCurrentUserId } from '../session';

export function PostDetailPage() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const currentUserId = getCurrentUserId();

  const { data: post, isLoading } = useQuery({
    queryKey: ['post', postId],
    queryFn: async () => (await api.get<PostDetail>(`/posts/${postId}`)).data,
    enabled: Boolean(postId),
  });

  const statusMutation = useMutation({
    mutationFn: async (status: PostStatus) => (await api.patch(`/posts/${postId}/status`, { status })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['post', postId] }),
  });

  const chatMutation = useMutation({
    mutationFn: async () => (await api.post('/chatrooms', { post_id: Number(postId) })).data,
    onSuccess: (room) => navigate(`/chats/${room.id}`),
  });

  if (isLoading || !post) {
    return <main className="mx-auto max-w-4xl px-4 py-8">게시글을 불러오는 중입니다.</main>;
  }

  const isAuthor = currentUserId === post.author.id;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="grid gap-4 sm:grid-cols-3">
        {(post.images.length ? post.images : [{ id: 0, url: '', sort_order: 0 }]).map((image) => (
          <div key={image.id} className="aspect-[4/3] overflow-hidden rounded-lg bg-stone-200">
            {image.url ? <img className="h-full w-full object-cover" src={image.url} alt="" /> : <div className="flex h-full items-center justify-center">이미지 없음</div>}
          </div>
        ))}
      </div>

      <section className="mt-6 rounded-lg bg-white p-6 shadow-sm">
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="rounded bg-emerald-100 px-2 py-1 text-emerald-800">{categoryLabel(post.category)}</span>
          <span className="rounded bg-stone-100 px-2 py-1">{statusLabel(post.status)}</span>
        </div>
        <h1 className="mt-4 text-3xl font-bold">{post.title}</h1>
        <p className="mt-2 text-2xl font-bold">{formatMoney(post.price)}</p>
        <p className="mt-2 text-stone-600">{post.location}</p>
        <p className="mt-4 whitespace-pre-wrap leading-7">{post.description}</p>

        {post.category === 'ROOM' && (
          <div className="mt-6 grid gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <p className="font-semibold text-emerald-900">작성자 확인 완료</p>
            <p className="text-sm text-emerald-900">작성자가 집주인/관리자 확인을 완료했다고 표시한 게시글입니다. 계약 조건은 직접 재확인하세요.</p>
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              <Info label="교육장 거리" value={formatDistance(post.distance_from_ssafy_meters)} />
              <Info label="입주 가능일" value={post.available_date ?? '-'} />
              <Info label="보증금" value={formatMoney(post.deposit)} />
              <Info label="월세" value={formatMoney(post.monthly_rent)} />
              <Info label="관리비" value={formatMoney(post.maintenance_fee)} />
              <Info label="포함 옵션" value={post.included_options?.join(', ') || '-'} />
            </dl>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-2">
          {!isAuthor && (
            <button
              className="rounded-md bg-emerald-700 px-4 py-3 font-semibold text-white"
              onClick={() => chatMutation.mutate()}
              type="button"
            >
              <MessageCircle className="mr-1 inline size-4" />
              문의하기
            </button>
          )}
          {isAuthor && (
            <>
              {(['AVAILABLE', 'RESERVED', 'DONE'] as PostStatus[]).map((status) => (
                <button
                  key={status}
                  className="rounded-md border bg-white px-4 py-3"
                  onClick={() => statusMutation.mutate(status)}
                  type="button"
                >
                  {statusLabel(status)}
                </button>
              ))}
            </>
          )}
        </div>
      </section>
    </main>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-stone-500">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}

