import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, type PostListItem, type PostStatus } from '../api';
import {
  detailCategoryBadge,
  formatChatTime,
  formatRoomPriceLine,
  statusLabel,
} from '../format';
import { FabNewPost } from '../components/FabNewPost';
import { StatusStatePreset } from '../components/StatusState';
import { CARD_SURFACE, LIST_STACK, PAGE_DESKTOP_TITLE, PAGE_LEAD, PAGE_MAIN } from '../layout';
import { MY_POSTS_PATH, postDetailBackState } from '../postNavigation';
import { getCurrentUserId } from '../session';

const statusFilters: { label: string; value: PostStatus | null }[] = [
  { label: '전체', value: null },
  { label: '거래가능', value: 'AVAILABLE' },
  { label: '예약중', value: 'RESERVED' },
  { label: '완료', value: 'DONE' },
];

const PLACEHOLDER_THUMB =
  'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=200&q=80';

export function MyPostsPage() {
  const userId = getCurrentUserId();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = (searchParams.get('status') as PostStatus | null) || null;

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['my-posts', statusFilter],
    queryFn: async () =>
      (
        await api.get<PostListItem[]>('/posts/mine', {
          params: statusFilter ? { status: statusFilter } : undefined,
        })
      ).data,
    enabled: Boolean(userId),
  });

  const counts = useQuery({
    queryKey: ['my-posts-counts'],
    queryFn: async () => (await api.get<PostListItem[]>('/posts/mine')).data,
    enabled: Boolean(userId),
  });

  const countByStatus = useMemo(() => {
    const all = counts.data ?? [];
    return {
      all: all.length,
      AVAILABLE: all.filter((p) => p.status === 'AVAILABLE').length,
      RESERVED: all.filter((p) => p.status === 'RESERVED').length,
      DONE: all.filter((p) => p.status === 'DONE').length,
    };
  }, [counts.data]);

  function setStatusFilter(next: PostStatus | null) {
    const params = new URLSearchParams(searchParams);
    if (next) params.set('status', next);
    else params.delete('status');
    setSearchParams(params);
  }

  return (
    <main className={PAGE_MAIN}>
      <header className="md:mb-8">
        <h1 className={PAGE_DESKTOP_TITLE}>내 게시글 관리</h1>
        <p className={PAGE_LEAD}>
          총 <span className="font-bold text-[#111827]">{countByStatus.all}</span>개의 게시글
        </p>
      </header>

      <StatusFilters active={statusFilter} counts={countByStatus} onSelect={setStatusFilter} />

      {!userId && (
        <div className="mt-8 rounded-lg border border-[#e2e8f0] bg-white p-8 text-center">
          <p className="text-sm text-[#64748b]">내 게시글을 관리하려면 로그인이 필요합니다.</p>
          <Link
            className="mt-4 inline-flex rounded-lg bg-[#2563eb] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1d4ed8]"
            to="/login"
          >
            로그인하기
          </Link>
        </div>
      )}

      {userId && isLoading && (
        <p className="mt-8 text-sm text-[#64748b]">게시글을 불러오는 중입니다.</p>
      )}

      {userId && !isLoading && posts.length === 0 && (
        <div className="mt-8">
          {statusFilter ? (
            <StatusStatePreset
              onAction={() => setStatusFilter(null)}
              preset="noSearchResults"
            />
          ) : (
            <StatusStatePreset preset="noMyPosts" />
          )}
        </div>
      )}

      {userId && !isLoading && posts.length > 0 && (
        <ul className={LIST_STACK}>
          {posts.map((post) => (
            <MyPostCard
              key={post.id}
              onDeleted={() => {
                queryClient.invalidateQueries({ queryKey: ['my-posts'] });
                queryClient.invalidateQueries({ queryKey: ['my-posts-counts'] });
                queryClient.invalidateQueries({ queryKey: ['posts'] });
              }}
              onStatusChanged={(postId, newStatus) => {
                queryClient.setQueriesData<PostListItem[]>({ queryKey: ['my-posts'] }, (current) => {
                  if (!current) return current;
                  if (statusFilter && statusFilter !== newStatus) {
                    return current.filter((item) => item.id !== postId);
                  }
                  return current.map((item) =>
                    item.id === postId ? { ...item, status: newStatus } : item,
                  );
                });
                queryClient.invalidateQueries({ queryKey: ['my-posts-counts'] });
                queryClient.invalidateQueries({ queryKey: ['posts'] });
                queryClient.invalidateQueries({ queryKey: ['post', String(postId)] });
              }}
              post={post}
            />
          ))}
        </ul>
      )}

      <FabNewPost />
    </main>
  );
}

function StatusFilters({
  active,
  counts,
  onSelect,
}: {
  active: PostStatus | null;
  counts: { all: number; AVAILABLE: number; RESERVED: number; DONE: number };
  onSelect: (value: PostStatus | null) => void;
}) {
  return (
    <nav className="mt-4 flex flex-wrap gap-2 md:mt-6">
      {statusFilters.map((item) => {
        const isActive = active === item.value || (!active && item.value === null);
        const count =
          item.value === null
            ? counts.all
            : item.value === 'AVAILABLE'
              ? counts.AVAILABLE
              : item.value === 'RESERVED'
                ? counts.RESERVED
                : counts.DONE;
        return (
          <button
            key={item.label}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition md:px-5 md:py-2.5 md:text-base ${
              isActive
                ? 'bg-[#2563eb] text-white shadow-sm'
                : 'border border-[#e2e8f0] bg-white text-[#64748b] hover:border-[#2563eb] hover:text-[#2563eb]'
            }`}
            onClick={() => onSelect(item.value)}
            type="button"
          >
            {item.label}
            {count > 0 && <span className="ml-1.5 opacity-80">({count})</span>}
          </button>
        );
      })}
    </nav>
  );
}

function MyPostCard({
  post,
  onStatusChanged,
  onDeleted,
}: {
  post: PostListItem;
  onStatusChanged: (postId: number, status: PostStatus) => void;
  onDeleted: () => void;
}) {
  const [deleting, setDeleting] = useState(false);
  const category = detailCategoryBadge(post.category);
  const priceLabel = formatRoomPriceLine(post);

  const statusMutation = useMutation({
    mutationFn: async (status: PostStatus) => {
      await api.patch(`/posts/${post.id}/status`, { status });
      return status;
    },
    onSuccess: (newStatus) => onStatusChanged(post.id, newStatus),
  });

  async function handleDelete() {
    if (!window.confirm('이 게시글을 삭제할까요?')) return;
    setDeleting(true);
    try {
      await api.delete(`/posts/${post.id}`);
      onDeleted();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <li className={CARD_SURFACE}>
      <div className="flex gap-3 p-3 md:gap-4 md:p-5">
        <Link className="shrink-0" state={postDetailBackState(MY_POSTS_PATH)} to={`/posts/${post.id}`}>
          <img
            alt=""
            className="size-20 rounded-lg object-cover bg-[#e2e8f0] md:size-28"
            src={post.thumbnail_url ?? PLACEHOLDER_THUMB}
          />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold md:text-xs ${category.className}`}>
              {category.label}
            </span>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold md:text-xs ${statusPillClass(post.status)}`}>
              {statusLabel(post.status)}
            </span>
          </div>

          <Link
            className="mt-1 block truncate text-sm font-bold text-[#111827] hover:text-[#2563eb] md:text-lg"
            state={postDetailBackState(MY_POSTS_PATH)}
            to={`/posts/${post.id}`}
          >
            {post.title}
          </Link>

          <p className="mt-1 text-base font-extrabold text-[#0b55d9] md:text-xl">{priceLabel}</p>

          <p className="mt-1 text-xs text-[#64748b] md:text-sm">
            업데이트: {formatChatTime(post.updated_at)}
          </p>

          <div className="mt-3 hidden items-center gap-4 md:flex">
            <Link
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#64748b] hover:text-[#2563eb]"
              to={`/posts/${post.id}/edit`}
            >
              <Pencil aria-hidden="true" className="size-4" />
              수정
            </Link>
            <button
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#dc2626] hover:text-[#b91c1c] disabled:opacity-50"
              disabled={deleting}
              onClick={handleDelete}
              type="button"
            >
              <Trash2 aria-hidden="true" className="size-4" />
              삭제
            </button>
          </div>
        </div>

        <div className="hidden shrink-0 flex-col items-end justify-between md:flex">
          <StatusSegment
            disabled={statusMutation.isPending}
            onChange={(status) => statusMutation.mutate(status)}
            value={post.status}
          />
        </div>
      </div>

      <div className="border-t border-[#e2e8f0] px-3 py-2 md:hidden">
        <StatusSegment
          disabled={statusMutation.isPending}
          onChange={(status) => statusMutation.mutate(status)}
          value={post.status}
        />
        <div className="mt-2 flex items-center justify-end gap-4">
          <Link
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#64748b]"
            to={`/posts/${post.id}/edit`}
          >
            <Pencil aria-hidden="true" className="size-4" />
            수정
          </Link>
          <button
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#dc2626] disabled:opacity-50"
            disabled={deleting}
            onClick={handleDelete}
            type="button"
          >
            <Trash2 aria-hidden="true" className="size-4" />
            삭제
          </button>
        </div>
      </div>
    </li>
  );
}

function StatusSegment({
  value,
  onChange,
  disabled,
}: {
  value: PostStatus;
  onChange: (status: PostStatus) => void;
  disabled?: boolean;
}) {
  const options: PostStatus[] = ['AVAILABLE', 'RESERVED', 'DONE'];

  return (
    <div className="flex w-full overflow-hidden rounded-lg border border-[#e2e8f0] bg-[#f1f5f9] p-1 md:w-auto" role="group">
      {options.map((status) => {
        const active = value === status;
        return (
          <button
            key={status}
            className={`flex-1 rounded-md px-3 py-2 text-xs font-bold transition md:min-w-[72px] md:text-sm ${
              active ? statusSegmentActiveClass(status) : 'text-[#64748b] hover:text-[#111827]'
            }`}
            disabled={disabled}
            onClick={() => onChange(status)}
            type="button"
          >
            {statusLabel(status)}
          </button>
        );
      })}
    </div>
  );
}

function statusPillClass(status: PostStatus) {
  if (status === 'AVAILABLE') return 'bg-[#dbeafe] text-[#0b55d9]';
  if (status === 'RESERVED') return 'bg-[#fef3c7] text-[#92400e]';
  return 'bg-[#f1f5f9] text-[#64748b]';
}

function statusSegmentActiveClass(status: PostStatus) {
  if (status === 'AVAILABLE') return 'bg-[#2563eb] text-white shadow-sm';
  if (status === 'RESERVED') return 'bg-[#dbeafe] text-[#0b55d9] shadow-sm';
  return 'bg-[#e2e8f0] text-[#64748b]';
}
