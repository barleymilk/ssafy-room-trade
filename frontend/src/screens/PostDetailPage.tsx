import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  ChevronLeft,
  Heart,
  MapPin,
  MessageCircle,
  MoreVertical,
  Share2,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, type PostDetail, type PostStatus } from '../api';
import {
  detailCategoryBadge,
  formatDistance,
  formatManwon,
  formatMoney,
  formatPostDate,
  formatRoomPriceLine,
  statusBadgeClass,
  statusLabel,
} from '../format';
import { isPostSaved, toggleSavedPost } from '../favorites';
import { getCurrentUserId } from '../session';

const PLACEHOLDER_IMAGES = [
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1502672260266-1c1ef937a279?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
];

export function PostDetailPage() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const currentUserId = getCurrentUserId();
  const [selectedImage, setSelectedImage] = useState(0);
  const [liked, setLiked] = useState(false);

  const { data: post, isLoading } = useQuery({
    queryKey: ['post', postId],
    queryFn: async () => (await api.get<PostDetail>(`/posts/${postId}`)).data,
    enabled: Boolean(postId),
  });

  useEffect(() => {
    if (post) setLiked(isPostSaved(currentUserId, post.id));
  }, [post, currentUserId]);

  function handleToggleLike() {
    if (!post) return;
    setLiked(toggleSavedPost(currentUserId, post.id));
  }

  const statusMutation = useMutation({
    mutationFn: async (status: PostStatus) => (await api.patch(`/posts/${postId}/status`, { status })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['post', postId] }),
  });

  const chatMutation = useMutation({
    mutationFn: async () => (await api.post('/chatrooms', { post_id: Number(postId) })).data,
    onSuccess: (room) => navigate(`/chats/${room.id}`),
  });

  if (isLoading || !post) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8fafc] text-[#64748b]">
        게시글을 불러오는 중입니다.
      </main>
    );
  }

  const isAuthor = currentUserId === post.author.id;
  const category = detailCategoryBadge(post.category);
  const imageUrls =
    post.images.length > 0
      ? post.images.sort((a, b) => a.sort_order - b.sort_order).map((image) => image.url)
      : PLACEHOLDER_IMAGES;
  const mannerScore = 36 + (post.author.id.charCodeAt(0) % 10);

  return (
    <main className="min-h-screen bg-[#f8fafc] pb-28 text-[#111827] md:pb-10">
      <header className="border-b border-[#e2e8f0] bg-[#eef4ff] md:bg-[#f8fafc]">
        <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between px-4 md:h-16 md:px-12 lg:px-16 xl:px-20">
          <div className="flex items-center gap-3">
            <button
              aria-label="뒤로 가기"
              className="flex size-10 items-center justify-center rounded-md text-[#111827] transition hover:bg-white/80 md:hidden"
              onClick={() => navigate(-1)}
              type="button"
            >
              <ChevronLeft aria-hidden="true" className="size-6" />
            </button>
            <button
              aria-label="뒤로 가기"
              className="hidden size-10 items-center justify-center rounded-md text-[#111827] transition hover:bg-[#eef4ff] md:flex"
              onClick={() => navigate(-1)}
              type="button"
            >
              <ArrowLeft aria-hidden="true" className="size-5" />
            </button>
            <Link className="text-lg font-extrabold text-[#0b55d9] md:text-2xl" to="/posts">
              싸피릴레이
            </Link>
            <span className="hidden text-base font-medium text-[#64748b] md:inline">매물 상세</span>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <button aria-label="공유" className="flex size-10 items-center justify-center text-[#111827] md:hidden" type="button">
              <Share2 aria-hidden="true" className="size-5" />
            </button>
            <button aria-label="더보기" className="flex size-10 items-center justify-center text-[#111827] md:hidden" type="button">
              <MoreVertical aria-hidden="true" className="size-5" />
            </button>
            <Link
              className="hidden rounded-lg bg-[#2563eb] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#1d4ed8] md:inline-flex"
              to="/posts/new"
            >
              게시글 등록
            </Link>
          </div>
        </div>
        <h1 className="pb-3 text-center text-base font-bold md:hidden">매물 상세</h1>
      </header>

      <div className="mx-auto max-w-[1280px] px-4 md:px-12 md:py-8 lg:px-16 xl:px-20">
        <div className="md:grid md:grid-cols-2 md:gap-10 lg:gap-14">
          <ImageGallery
            imageUrls={imageUrls}
            onSelect={setSelectedImage}
            selectedIndex={selectedImage}
          />

          <div className="mt-4 md:mt-0">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-bold md:text-sm ${category.className}`}>
                  {category.label}
                </span>
                <span className={`rounded-full px-3 py-1 text-xs font-bold md:text-sm ${statusBadgeClass(post.status)}`}>
                  {statusLabel(post.status)}
                </span>
              </div>
              <span className="shrink-0 text-xs text-[#64748b] md:text-sm">{formatPostDate(post.created_at)}</span>
            </div>

            <h2 className="mt-4 text-2xl font-extrabold leading-snug text-[#111827] md:text-3xl">{post.title}</h2>
            <p className="mt-3 text-2xl font-extrabold text-[#0b55d9] md:text-4xl">{formatRoomPriceLine(post)}</p>
            <p className="mt-2 flex items-center gap-2 text-sm text-[#64748b] md:text-base">
              <MapPin aria-hidden="true" className="size-4 shrink-0 md:size-5" />
              {post.location}
            </p>

            <AuthorCard mannerScore={mannerScore} nickname={post.author.nickname} />

            <p className="mt-5 hidden whitespace-pre-wrap text-sm leading-relaxed text-[#475569] md:block md:text-base">
              {post.description}
            </p>

            {post.category === 'ROOM' && (
              <RoomInfoCard post={post} />
            )}

            {isAuthor && (
              <div className="mt-6 hidden flex-wrap gap-2 md:flex">
                {(['AVAILABLE', 'RESERVED', 'DONE'] as PostStatus[]).map((status) => (
                  <button
                    key={status}
                    className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${
                      post.status === status
                        ? 'border-[#2563eb] bg-[#eef4ff] text-[#2563eb]'
                        : 'border-[#e2e8f0] bg-white text-[#64748b] hover:border-[#cbd5e1]'
                    }`}
                    onClick={() => statusMutation.mutate(status)}
                    type="button"
                  >
                    {statusLabel(status)}
                  </button>
                ))}
              </div>
            )}

            {!isAuthor && (
              <div className="mt-8 hidden gap-3 md:flex">
                <button
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#2563eb] py-3.5 text-base font-bold text-white transition hover:bg-[#1d4ed8] disabled:bg-[#93c5fd]"
                  disabled={chatMutation.isPending}
                  onClick={() => chatMutation.mutate()}
                  type="button"
                >
                  <MessageCircle aria-hidden="true" className="size-5" />
                  문의하기
                </button>
                <button
                  aria-label="찜하기"
                  className={`flex size-12 items-center justify-center rounded-lg border transition ${
                    liked ? 'border-[#2563eb] bg-[#eef4ff] text-[#2563eb]' : 'border-[#e2e8f0] bg-white text-[#111827]'
                  }`}
                  onClick={handleToggleLike}
                  type="button"
                >
                  <Heart aria-hidden="true" className={`size-5 ${liked ? 'fill-current' : ''}`} />
                </button>
              </div>
            )}
          </div>
        </div>

        <section className="mt-8 md:hidden">
          <h3 className="text-base font-bold">상세 설명</h3>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#64748b]">{post.description}</p>
        </section>

        {post.category === 'ROOM' && (
          <section className="mt-8 md:hidden">
            <h3 className="text-base font-bold">위치</h3>
            <div className="relative mt-3 overflow-hidden rounded-lg border border-[#e2e8f0] bg-gradient-to-br from-[#dbeafe] to-[#e2e8f0]">
              <div className="flex min-h-[160px] items-center justify-center">
                <MapPin aria-hidden="true" className="size-10 text-[#64748b]" />
              </div>
              <span className="absolute bottom-3 left-3 rounded-md bg-white px-3 py-1.5 text-xs font-semibold shadow-sm">
                {post.location} 인근
              </span>
            </div>
          </section>
        )}
      </div>

      {!isAuthor && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e2e8f0] bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
          <div className="flex items-center gap-3">
            <button
              aria-label="찜하기"
              className={`flex size-11 shrink-0 items-center justify-center rounded-lg border ${
                liked ? 'border-[#2563eb] text-[#2563eb]' : 'border-[#e2e8f0] text-[#111827]'
              }`}
              onClick={handleToggleLike}
              type="button"
            >
              <Heart aria-hidden="true" className={`size-5 ${liked ? 'fill-current' : ''}`} />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-[#0b55d9]">{formatRoomPriceLine(post)}</p>
              {post.category === 'ROOM' && post.maintenance_fee != null && (
                <p className="text-xs text-[#64748b]">관리비 {formatManwon(post.maintenance_fee)}만</p>
              )}
            </div>
            <button
              className="flex h-11 shrink-0 items-center justify-center rounded-lg bg-[#2563eb] px-6 text-sm font-bold text-white disabled:bg-[#93c5fd]"
              disabled={chatMutation.isPending}
              onClick={() => chatMutation.mutate()}
              type="button"
            >
              문의하기
            </button>
          </div>
        </div>
      )}

      {isAuthor && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e2e8f0] bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:hidden">
          <div className="grid grid-cols-3 gap-2">
            {(['AVAILABLE', 'RESERVED', 'DONE'] as PostStatus[]).map((status) => (
              <button
                key={status}
                className={`rounded-lg border py-2.5 text-sm font-semibold ${
                  post.status === status ? 'border-[#2563eb] bg-[#eef4ff] text-[#2563eb]' : 'border-[#e2e8f0] bg-[#f8fafc]'
                }`}
                onClick={() => statusMutation.mutate(status)}
                type="button"
              >
                {statusLabel(status)}
              </button>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}

function ImageGallery({
  imageUrls,
  selectedIndex,
  onSelect,
}: {
  imageUrls: string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}) {
  const mainUrl = imageUrls[selectedIndex] ?? imageUrls[0];
  const thumbnails = imageUrls.slice(0, 4);
  const extraCount = imageUrls.length > 4 ? imageUrls.length - 4 : 0;

  return (
    <section>
      <div className="overflow-hidden rounded-lg border border-[#e2e8f0] bg-[#e2e8f0] md:rounded-xl">
        <div className="relative aspect-[4/3] md:aspect-[5/4]">
          <img alt="" className="size-full object-cover" src={mainUrl} />
          {imageUrls.length > 1 && (
            <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white md:hidden">
              {selectedIndex + 1}/{imageUrls.length}
            </span>
          )}
        </div>
      </div>
      {thumbnails.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-2 md:gap-3">
          {thumbnails.map((url, index) => {
            const isLastWithMore = index === 3 && extraCount > 0;
            const active = selectedIndex === index;
            return (
              <button
                key={`${url}-${index}`}
                className={`relative aspect-square overflow-hidden rounded-md border-2 transition md:rounded-lg ${
                  active ? 'border-[#2563eb]' : 'border-transparent'
                }`}
                onClick={() => onSelect(index)}
                type="button"
              >
                <img alt="" className="size-full object-cover" src={url} />
                {isLastWithMore && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-lg font-bold text-white">
                    +{extraCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

function AuthorCard({ nickname, mannerScore }: { nickname: string; mannerScore: number }) {
  return (
    <div className="mt-5 rounded-lg border border-[#e2e8f0] bg-white p-4 md:mt-6">
      <div className="flex items-center gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#dbeafe] text-lg font-bold text-[#2563eb]">
          {nickname.slice(0, 1)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-[#111827]">{nickname}</p>
          <p className="text-xs text-[#64748b] md:text-sm">SSAFY 교육생</p>
          <div className="mt-2 md:hidden">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#64748b]">매너온도</span>
              <span className="font-bold text-[#2563eb]">{mannerScore}.0°C</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#e2e8f0]">
              <div className="h-full rounded-full bg-[#2563eb]" style={{ width: `${Math.min(mannerScore, 50) * 2}%` }} />
            </div>
          </div>
        </div>
        <button className="hidden shrink-0 rounded-md border border-[#e2e8f0] px-3 py-1.5 text-sm font-semibold text-[#64748b] md:block" type="button">
          프로필 보기
        </button>
      </div>
      <div className="mt-3 hidden items-center gap-3 md:flex">
        <span className="text-sm text-[#64748b]">매너온도 {mannerScore}.5°C</span>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#e2e8f0]">
          <div className="h-full rounded-full bg-[#2563eb]" style={{ width: `${Math.min(mannerScore, 50) * 2}%` }} />
        </div>
      </div>
    </div>
  );
}

function RoomInfoCard({ post }: { post: PostDetail }) {
  return (
    <section className="mt-6 rounded-lg border border-[#e2e8f0] bg-white p-4 md:p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-bold md:text-lg">매물 세부 정보</h3>
        {post.landlord_consent_checked && (
          <span className="shrink-0 rounded-md bg-[#eef4ff] px-2.5 py-1 text-xs font-bold text-[#2563eb]">
            작성자 확인 완료
          </span>
        )}
      </div>

      {post.landlord_consent_checked && (
        <div className="mt-4 flex gap-2 rounded-md border border-[#fde68a] bg-[#fffbeb] px-3 py-2.5">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#f59e0b]" />
          <p className="text-xs leading-relaxed text-[#64748b] md:text-sm">
            작성자가 집주인/관리자 확인을 완료했다고 표시한 게시글입니다. 계약 조건은 직접 재확인하세요.
          </p>
        </div>
      )}

      <dl className="mt-4 space-y-3 text-sm md:grid md:grid-cols-2 md:gap-x-6 md:gap-y-4">
        <DetailRow
          label="SSAFY 구미 교육장까지"
          value={
            <span className="inline-flex rounded-full bg-[#0f766e] px-3 py-1 text-xs font-bold text-white md:text-sm">
              {formatDistance(post.distance_from_ssafy_meters)}
            </span>
          }
        />
        <DetailRow label="입주 가능일" value={post.available_date ?? '즉시 입주'} />
        <DetailRow
          label="보증금 / 월세"
          value={`${formatManwon(post.deposit)}만원 / ${formatManwon(post.monthly_rent)}만원`}
        />
        <DetailRow label="관리비" value={`${formatManwon(post.maintenance_fee)}만원`} />
      </dl>

      {post.included_options && post.included_options.length > 0 && (
        <div className="mt-4">
          <p className="text-sm font-semibold text-[#64748b]">포함 옵션</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {post.included_options.map((option) => (
              <span
                key={option}
                className="rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-3 py-1.5 text-xs font-medium text-[#475569] md:text-sm"
              >
                {option}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium text-[#64748b] md:text-sm">{label}</dt>
      <dd className="mt-1 font-semibold text-[#111827]">{value}</dd>
    </div>
  );
}
