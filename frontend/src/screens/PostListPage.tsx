import { useQuery } from '@tanstack/react-query';
import { Eye, Heart, MapPin, MessageSquare, UserRoundCheck } from 'lucide-react';
import { type MouseEvent, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useFavoriteIds, useToggleFavorite } from '../favorites';
import { getCurrentUserId } from '../session';
import { StatusStatePreset } from '../components/StatusState';
import { api, type PostCategory, type PostListItem, type PostStatus } from '../api';
import { formatDistance, formatMoney, statusLabel } from '../format';
import { FabNewPost } from '../components/FabNewPost';
import { CARD_GRID, PAGE_MAIN } from '../layout';
import { POST_LIST_PATH, postDetailBackState } from '../postNavigation';
import { buildPostsHref, getPostSearchKeyword } from '../postsQuery';

const categoryFilters: { label: string; value: PostCategory | null }[] = [
  { label: '전체', value: null },
  { label: '원룸', value: 'ROOM' },
  { label: '생활물품', value: 'ITEM' },
  { label: '교재', value: 'BOOK' },
];

const statusFilters: { label: string; value: PostStatus }[] = [
  { label: '거래가능', value: 'AVAILABLE' },
  { label: '예약중', value: 'RESERVED' },
  { label: '완료', value: 'DONE' },
];

const ALL_POST_STATUSES: PostStatus[] = ['AVAILABLE', 'RESERVED', 'DONE'];

/** URL에 status가 없거나 세 가지 모두 선택된 경우 → 전체 */
function parseSelectedStatuses(searchParams: URLSearchParams): PostStatus[] | null {
  const raw = searchParams.get('status');
  if (!raw) return null;

  const parsed = raw
    .split(',')
    .map((value) => value.trim())
    .filter((value): value is PostStatus => ALL_POST_STATUSES.includes(value as PostStatus));

  if (parsed.length === 0) return null;
  if (parsed.length === ALL_POST_STATUSES.length && ALL_POST_STATUSES.every((s) => parsed.includes(s))) {
    return null;
  }

  return parsed;
}

function toggleStatusSelection(
  current: PostStatus[] | null,
  target: PostStatus | 'ALL',
): PostStatus[] | null {
  if (target === 'ALL') return null;

  if (current === null) {
    return [target];
  }

  const next = new Set(current);
  if (next.has(target)) {
    next.delete(target);
    if (next.size === 0) return null;
  } else {
    next.add(target);
  }

  const values = ALL_POST_STATUSES.filter((status) => next.has(status));
  if (values.length === ALL_POST_STATUSES.length) return null;
  return values;
}

export function PostListPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentUserId = getCurrentUserId();
  const { data: favoriteIds = [] } = useFavoriteIds(Boolean(currentUserId));
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);
  const toggleFavorite = useToggleFavorite();
  const category = (searchParams.get('category') as PostCategory | null) || null;
  const selectedStatuses = parseSelectedStatuses(searchParams);
  const isAllStatuses = selectedStatuses === null;
  const keyword = getPostSearchKeyword(searchParams);

  const hasFilters = Boolean(category || !isAllStatuses || keyword);

  const { data: fetchedPosts = [], isLoading } = useQuery({
    queryKey: ['posts', category, isAllStatuses ? 'all' : selectedStatuses.join(','), keyword],
    queryFn: async () =>
      (
        await api.get<PostListItem[]>('/posts', {
          params: {
            category: category || undefined,
            status:
              !isAllStatuses && selectedStatuses.length === 1 ? selectedStatuses[0] : undefined,
            q: keyword || undefined,
          },
        })
      ).data,
  });

  const data = useMemo(() => {
    if (isAllStatuses) return fetchedPosts;
    const allowed = new Set(selectedStatuses);
    return fetchedPosts.filter((post) => allowed.has(post.status));
  }, [fetchedPosts, isAllStatuses, selectedStatuses]);

  function handleToggleFavorite(event: MouseEvent, postId: number, saved: boolean) {
    event.preventDefault();
    event.stopPropagation();
    if (!currentUserId) {
      navigate('/login');
      return;
    }
    toggleFavorite.mutate({ postId, saved });
  }

  return (
    <main className={PAGE_MAIN}>
      <section className="hidden md:block">
        <h1 className="text-5xl font-extrabold tracking-normal text-[#111827]">구미 생활 인수인계</h1>
        <p className="mt-5 text-2xl text-[#1f2937]">원룸, 생활물품, 교재를 SSAFY 교육생끼리 이어받습니다.</p>
      </section>

      <section className="md:mt-20 md:flex md:items-center md:justify-between">
        <CategoryTabs
          activeCategory={category}
          searchParams={searchParams}
          selectedStatuses={selectedStatuses}
        />
        <StatusFilters
          activeCategory={category}
          searchParams={searchParams}
          selectedStatuses={selectedStatuses}
        />
      </section>

      {isLoading && <p className="mt-6 text-sm text-[#64748b] md:mt-10 md:text-base">게시글을 불러오는 중입니다.</p>}
      {!isLoading && data.length === 0 && (
        <div className="mt-6 md:mt-10">
          {hasFilters ? (
            <StatusStatePreset actionTo="/posts" preset="noSearchResults" />
          ) : (
            <StatusStatePreset preset="noPosts" />
          )}
        </div>
      )}

      <section className={CARD_GRID}>
        {data.map((post, index) => (
          <PostCard
            key={post.id}
            index={index}
            onToggleFavorite={handleToggleFavorite}
            post={post}
            saved={favoriteSet.has(post.id)}
          />
        ))}
      </section>

      <FabNewPost />
    </main>
  );
}

function CategoryTabs({
  activeCategory,
  selectedStatuses,
  searchParams,
}: {
  activeCategory: PostCategory | null;
  selectedStatuses: PostStatus[] | null;
  searchParams: URLSearchParams;
}) {
  return (
    <nav className="flex overflow-x-auto rounded-md border border-[#cbd5e1] bg-[#eef4ff] p-1 text-sm font-semibold text-[#111827] md:w-[430px] md:text-base">
      {categoryFilters.map((item) => {
        const active = activeCategory === item.value || (!activeCategory && item.value === null);
        return (
          <Link
            key={item.label}
            className={`flex h-8 min-w-[74px] items-center justify-center rounded px-4 transition md:h-10 md:min-w-[98px] ${
              active ? 'border border-[#cbd5e1] bg-white text-[#0b55d9] shadow-sm' : 'text-[#111827] hover:text-[#2563eb]'
            }`}
            to={buildPostsHref(item.value, selectedStatuses, searchParams)}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function StatusFilters({
  activeCategory,
  selectedStatuses,
  searchParams,
}: {
  activeCategory: PostCategory | null;
  selectedStatuses: PostStatus[] | null;
  searchParams: URLSearchParams;
}) {
  const navigate = useNavigate();
  const allChecked = selectedStatuses === null;

  function applySelection(next: PostStatus[] | null) {
    navigate(buildPostsHref(activeCategory, next, searchParams));
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#111827] md:mt-0 md:gap-6 md:text-base">
      <StatusFilterCheckbox checked={allChecked} label="전체" onToggle={() => applySelection(null)} />
      {statusFilters.map((item) => (
        <StatusFilterCheckbox
          key={item.value}
          checked={Boolean(selectedStatuses?.includes(item.value))}
          label={item.label}
          onToggle={() => applySelection(toggleStatusSelection(selectedStatuses, item.value))}
        />
      ))}
    </div>
  );
}

function StatusFilterCheckbox({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button className="flex items-center gap-1.5 md:gap-2" onClick={onToggle} type="button">
      <span
        aria-hidden="true"
        className={`flex size-3.5 items-center justify-center rounded-sm border md:size-5 ${
          checked ? 'border-[#2563eb] bg-[#2563eb] text-white' : 'border-[#cbd5e1] bg-white'
        }`}
      >
        {checked && <span className="text-[10px] leading-none md:text-xs">✓</span>}
      </span>
      <span>{label}</span>
    </button>
  );
}

function PostCard({
  post,
  index,
  saved,
  onToggleFavorite,
}: {
  post: PostListItem;
  index: number;
  saved: boolean;
  onToggleFavorite: (event: MouseEvent, postId: number, saved: boolean) => void;
}) {
  const category = cardCategory(post.category);
  const available = post.status === 'AVAILABLE';
  const reserved = post.status === 'RESERVED';
  const metricSeed = post.id + index * 17;
  const detailTo = `/posts/${post.id}`;
  const detailState = postDetailBackState(POST_LIST_PATH);

  return (
    <article className="group overflow-hidden rounded-lg border border-[#cbd5e1] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link className="relative block aspect-[1.08/1] overflow-hidden bg-[#e2e8f0] md:aspect-[2.1/1]" state={detailState} to={detailTo}>
        {post.thumbnail_url ? (
          <img className="h-full w-full object-cover transition group-hover:scale-[1.02]" src={post.thumbnail_url} alt="" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-[#64748b]">이미지 없음</div>
        )}
        <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold md:left-6 md:top-6 md:text-base ${category.className}`}>
          {category.label}
        </span>
      </Link>

      <div className="p-3 md:p-8">
        <div className="flex items-start gap-3">
          <Link className="line-clamp-1 flex-1 text-lg font-bold tracking-normal text-[#111827] md:text-3xl" state={detailState} to={detailTo}>
            {post.title}
          </Link>
          <button
            aria-label={saved ? '찜 해제' : '찜하기'}
            className="mt-0.5 shrink-0 rounded-md p-0.5 transition hover:bg-[#fef2f2] md:hidden"
            onClick={(event) => onToggleFavorite(event, post.id, saved)}
            type="button"
          >
            <Heart
              aria-hidden="true"
              className={`size-5 ${saved ? 'fill-red-50 text-red-600' : 'text-[#111827]'}`}
              strokeWidth={2}
            />
          </button>
        </div>

        <Link className="mt-2 block md:mt-5" state={detailState} to={detailTo}>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xl font-extrabold tracking-normal text-[#0b55d9] md:text-4xl">{formatCardPrice(post)}</p>
            {post.category === 'ROOM' && (
              <span className="hidden rounded-full border border-[#99f6e4] bg-[#ecfdf5] px-4 py-1 text-base font-bold text-[#0f766e] md:inline-flex">
                교육장까지 {formatDistance(post.distance_from_ssafy_meters)}
              </span>
            )}
          </div>

          <div className="mt-3 flex items-end justify-between gap-3 md:mt-6">
            <div className="min-w-0 text-sm md:text-2xl">
              <p className="flex items-center gap-2 font-medium text-[#111827]">
                <MapPin aria-hidden="true" className="size-4 shrink-0 md:size-6" />
                <span className="truncate">{post.location}</span>
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs text-[#0b55d9] md:hidden">
                <UserRoundCheck aria-hidden="true" className="size-3.5" />
                {post.category === 'ROOM' ? `교육장까지 ${formatDistance(post.distance_from_ssafy_meters)}` : '판매자 확인'}
              </p>
            </div>

            <span className={`shrink-0 text-sm md:text-base ${reserved ? 'text-[#92400e]' : available ? 'text-[#047857]' : 'text-[#64748b]'}`}>
              {statusLabel(post.status)}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-[#e2e8f0] pt-2 text-[11px] text-[#64748b] md:hidden">
            <span>{index === 0 ? '방금 전' : index === 1 ? '15분 전' : index === 2 ? '2시간 전' : '이제'}</span>
            <span className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <Eye aria-hidden="true" className="size-3" />
                {42 + metricSeed * 3}
              </span>
              <span className="flex items-center gap-1">
                <MessageSquare aria-hidden="true" className="size-3" />
                {(metricSeed % 5) + 1}
              </span>
            </span>
          </div>
        </Link>
      </div>
    </article>
  );
}

function cardCategory(category: PostCategory) {
  if (category === 'ROOM') return { label: '원룸', className: 'bg-[#5eead4] text-[#065f46]' };
  if (category === 'ITEM') return { label: '생활물품', className: 'bg-[#dbeafe] text-[#0b55d9]' };
  return { label: '교재', className: 'bg-[#dbeafe] text-[#0b55d9]' };
}

function formatCardPrice(post: PostListItem) {
  if (post.category === 'ROOM' && post.price > 0) {
    return formatMoney(post.price);
  }
  return formatMoney(post.price);
}
