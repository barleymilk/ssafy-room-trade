import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Heart, MapPin } from 'lucide-react';
import { useEffect, useMemo, useState, type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, type PostCategory, type PostListItem } from '../api';
import { getSavedPostIds, SAVED_POSTS_CHANGED, toggleSavedPost } from '../favorites';
import {
  categoryLabel,
  formatChatTime,
  formatDistance,
  formatMoney,
  statusBadgeClass,
  statusLabel,
} from '../format';
import { getCurrentUserId } from '../session';

const categoryFilters: { label: string; value: PostCategory | null }[] = [
  { label: '전체', value: null },
  { label: '원룸', value: 'ROOM' },
  { label: '생활물품', value: 'ITEM' },
  { label: '교재', value: 'BOOK' },
];

const PAGE_SIZE = 6;

export function SavedPostsPage() {
  const userId = getCurrentUserId();
  const [searchParams, setSearchParams] = useSearchParams();
  const category = (searchParams.get('category') as PostCategory | null) || null;
  const page = Math.max(1, Number(searchParams.get('page') || '1') || 1);
  const [savedIds, setSavedIds] = useState(() => getSavedPostIds(userId));

  useEffect(() => {
    function syncSavedIds() {
      setSavedIds(getSavedPostIds(userId));
    }
    syncSavedIds();
    window.addEventListener(SAVED_POSTS_CHANGED, syncSavedIds);
    return () => window.removeEventListener(SAVED_POSTS_CHANGED, syncSavedIds);
  }, [userId]);

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['posts'],
    queryFn: async () => (await api.get<PostListItem[]>('/posts')).data,
  });

  const savedPosts = useMemo(() => {
    const idSet = new Set(savedIds);
    return posts
      .filter((post) => idSet.has(post.id))
      .filter((post) => !category || post.category === category);
  }, [posts, savedIds, category]);

  const totalPages = Math.max(1, Math.ceil(savedPosts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagePosts = savedPosts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function setCategory(next: PostCategory | null) {
    const params = new URLSearchParams(searchParams);
    if (next) params.set('category', next);
    else params.delete('category');
    params.delete('page');
    setSearchParams(params);
  }

  function setPage(next: number) {
    const params = new URLSearchParams(searchParams);
    if (next > 1) params.set('page', String(next));
    else params.delete('page');
    setSearchParams(params);
  }

  return (
    <main className="min-h-[calc(100vh-121px)] bg-[#f8fafc] px-3 py-4 text-[#111827] md:mx-auto md:min-h-[calc(100vh-93px)] md:max-w-[1280px] md:px-12 md:py-12 lg:px-16 xl:px-20">
      <header className="md:flex md:items-end md:justify-between md:gap-6">
        <div>
          <h1 className="hidden font-extrabold tracking-normal text-[#111827] md:block md:text-5xl">찜한 글</h1>
          <p className="mt-1 text-sm text-[#64748b] md:mt-3 md:text-lg">
            총 <span className="font-bold text-[#111827]">{savedPosts.length}</span>개의 게시글이 보관되어 있습니다.
          </p>
        </div>
        <CategoryFilters activeCategory={category} onSelect={setCategory} />
      </header>

      {!userId && (
        <div className="mt-8 rounded-lg border border-[#e2e8f0] bg-white p-8 text-center">
          <p className="text-sm text-[#64748b] md:text-base">찜한 글을 보려면 로그인이 필요합니다.</p>
          <Link
            className="mt-4 inline-flex rounded-lg bg-[#2563eb] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1d4ed8]"
            to="/login"
          >
            로그인하기
          </Link>
        </div>
      )}

      {userId && isLoading && (
        <p className="mt-8 text-sm text-[#64748b] md:text-base">찜한 게시글을 불러오는 중입니다.</p>
      )}

      {userId && !isLoading && savedPosts.length === 0 && (
        <div className="mt-8 rounded-lg border border-dashed border-[#cbd5e1] bg-white px-6 py-12 text-center md:mt-12 md:py-16">
          <p className="text-base font-semibold text-[#111827] md:text-lg">아직 찜한 게시글이 없습니다.</p>
          <p className="mt-2 text-sm text-[#64748b]">마음에 드는 게시글의 하트를 눌러 보관해 보세요.</p>
          <Link
            className="mt-6 inline-flex rounded-lg bg-[#2563eb] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1d4ed8] md:px-6 md:py-3 md:text-base"
            to="/posts"
          >
            게시글 둘러보기
          </Link>
        </div>
      )}

      {userId && !isLoading && savedPosts.length > 0 && (
        <>
          <section className="mt-4 grid gap-3 md:mt-10 md:grid-cols-3 md:gap-8">
            {pagePosts.map((post) => (
              <SavedPostCard key={post.id} post={post} userId={userId} />
            ))}
          </section>

          {totalPages > 1 && (
            <nav
              aria-label="페이지 이동"
              className="mt-8 flex items-center justify-center gap-2 md:mt-12"
            >
              <PaginationButton
                aria-label="이전 페이지"
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
              >
                <ChevronLeft aria-hidden="true" className="size-5" />
              </PaginationButton>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                <PaginationButton
                  key={pageNumber}
                  active={pageNumber === currentPage}
                  aria-current={pageNumber === currentPage ? 'page' : undefined}
                  onClick={() => setPage(pageNumber)}
                >
                  {pageNumber}
                </PaginationButton>
              ))}
              <PaginationButton
                aria-label="다음 페이지"
                disabled={currentPage >= totalPages}
                onClick={() => setPage(currentPage + 1)}
              >
                <ChevronRight aria-hidden="true" className="size-5" />
              </PaginationButton>
            </nav>
          )}
        </>
      )}
    </main>
  );
}

function CategoryFilters({
  activeCategory,
  onSelect,
}: {
  activeCategory: PostCategory | null;
  onSelect: (value: PostCategory | null) => void;
}) {
  return (
    <nav className="mt-4 flex flex-wrap gap-2 md:mt-0 md:shrink-0">
      {categoryFilters.map((item) => {
        const active = activeCategory === item.value || (!activeCategory && item.value === null);
        return (
          <button
            key={item.label}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition md:px-5 md:py-2.5 md:text-base ${
              active
                ? 'bg-[#2563eb] text-white shadow-sm'
                : 'border border-[#e2e8f0] bg-white text-[#64748b] hover:border-[#2563eb] hover:text-[#2563eb]'
            }`}
            onClick={() => onSelect(item.value)}
            type="button"
          >
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}

function SavedPostCard({ post, userId }: { post: PostListItem; userId: string }) {
  const category = cardCategory(post.category);

  function handleToggleFavorite(event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    toggleSavedPost(userId, post.id);
  }

  return (
    <article className="overflow-hidden rounded-lg border border-[#e2e8f0] bg-white shadow-sm transition hover:shadow-md">
      <div className="relative aspect-[4/3] bg-[#e2e8f0] md:aspect-[2.1/1]">
        <Link className="block size-full" to={`/posts/${post.id}`}>
          {post.thumbnail_url ? (
            <img alt="" className="size-full object-cover" src={post.thumbnail_url} />
          ) : (
            <div className="flex size-full items-center justify-center text-sm text-[#64748b]">이미지 없음</div>
          )}
        </Link>
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold md:left-4 md:top-4 md:px-3 md:text-xs ${statusBadgeClass(post.status)}`}
        >
          {statusLabel(post.status)}
        </span>
        <span
          className={`absolute left-3 top-11 hidden rounded-full px-2.5 py-1 text-[10px] font-bold md:left-4 md:top-14 md:inline-flex md:px-3 md:text-xs ${category.className}`}
        >
          {category.label}
        </span>
        <button
          aria-label="찜 해제"
          className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full border border-white/80 bg-white/95 text-red-500 shadow-sm transition hover:bg-white md:right-4 md:top-4 md:size-10"
          onClick={handleToggleFavorite}
          type="button"
        >
          <Heart aria-hidden="true" className="size-5 fill-current" />
        </button>
      </div>

      <Link className="block p-3 md:p-5" to={`/posts/${post.id}`}>
        <p className="text-xs font-semibold text-[#2563eb] md:hidden">{category.label}</p>
        {post.category === 'ROOM' && post.distance_from_ssafy_meters != null && (
          <p className="text-xs font-semibold text-[#0f766e] md:text-sm">
            교육장까지 {formatDistance(post.distance_from_ssafy_meters)}
          </p>
        )}
        <h2 className="mt-1 line-clamp-2 text-sm font-bold text-[#111827] md:mt-2 md:text-lg">{post.title}</h2>
        <p className="mt-1 flex items-center gap-1 text-xs text-[#64748b] md:text-sm">
          <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
          <span className="truncate">{post.location}</span>
        </p>
        <div className="mt-2 flex items-end justify-between gap-2 md:mt-3">
          <p className="text-base font-extrabold text-[#2563eb] md:text-xl">{formatMoney(post.price)}</p>
          <span className="shrink-0 text-xs text-[#64748b] md:text-sm">{formatChatTime(post.created_at)}</span>
        </div>
      </Link>
    </article>
  );
}

function PaginationButton({
  children,
  active,
  disabled,
  onClick,
  ...props
}: {
  children: ReactNode;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`flex size-9 items-center justify-center rounded-md text-sm font-semibold transition md:size-10 md:text-base ${
        active
          ? 'bg-[#2563eb] text-white'
          : disabled
            ? 'cursor-not-allowed text-[#cbd5e1]'
            : 'border border-[#e2e8f0] bg-white text-[#64748b] hover:border-[#2563eb] hover:text-[#2563eb]'
      }`}
      disabled={disabled}
      onClick={onClick}
      type="button"
      {...props}
    >
      {children}
    </button>
  );
}

function cardCategory(category: PostCategory) {
  if (category === 'ROOM') return { label: categoryLabel('ROOM'), className: 'bg-[#dbeafe] text-[#0b55d9]' };
  if (category === 'ITEM') return { label: categoryLabel('ITEM'), className: 'bg-[#ccfbf1] text-[#0f766e]' };
  return { label: categoryLabel('BOOK'), className: 'bg-[#dbeafe] text-[#0b55d9]' };
}
