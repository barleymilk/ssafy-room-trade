import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api, type PostCategory, type PostListItem, type PostStatus } from '../api';
import { categoryLabel, formatDistance, formatMoney, statusLabel } from '../format';

export function PostListPage() {
  const params = new URLSearchParams(window.location.search);
  const category = params.get('category') as PostCategory | null;
  const status = params.get('status') as PostStatus | null;

  const { data = [], isLoading } = useQuery({
    queryKey: ['posts', category, status],
    queryFn: async () =>
      (
        await api.get<PostListItem[]>('/posts', {
          params: { category: category || undefined, status: status || undefined },
        })
      ).data,
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">구미 생활 인수인계</h1>
          <p className="mt-2 text-stone-600">원룸, 생활물품, 교재를 SSAFY 교육생끼리 이어받습니다.</p>
        </div>
        <Filters />
      </div>

      {isLoading && <p className="mt-8">게시글을 불러오는 중입니다.</p>}
      {!isLoading && data.length === 0 && <p className="mt-8">조건에 맞는 게시글이 없습니다.</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((post) => (
          <Link key={post.id} to={`/posts/${post.id}`} className="overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm">
            <div className="aspect-[4/3] bg-stone-200">
              {post.thumbnail_url ? (
                <img className="h-full w-full object-cover" src={post.thumbnail_url} alt="" />
              ) : (
                <div className="flex h-full items-center justify-center text-stone-500">이미지 없음</div>
              )}
            </div>
            <div className="p-4">
              <div className="flex items-center gap-2 text-xs">
                <span className="rounded bg-emerald-100 px-2 py-1 text-emerald-800">{categoryLabel(post.category)}</span>
                <span className="rounded bg-stone-100 px-2 py-1">{statusLabel(post.status)}</span>
              </div>
              <h2 className="mt-3 line-clamp-2 text-lg font-semibold">{post.title}</h2>
              <p className="mt-1 font-bold">{formatMoney(post.price)}</p>
              <p className="mt-1 text-sm text-stone-600">{post.location}</p>
              {post.category === 'ROOM' && (
                <p className="mt-1 text-sm text-emerald-700">교육장까지 {formatDistance(post.distance_from_ssafy_meters)}</p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}

function Filters() {
  return (
    <div className="flex flex-wrap gap-2 text-sm">
      <a className="rounded-md border bg-white px-3 py-2" href="/posts">
        전체
      </a>
      <a className="rounded-md border bg-white px-3 py-2" href="/posts?category=ROOM">
        원룸
      </a>
      <a className="rounded-md border bg-white px-3 py-2" href="/posts?category=ITEM">
        생활물품
      </a>
      <a className="rounded-md border bg-white px-3 py-2" href="/posts?category=BOOK">
        교재
      </a>
    </div>
  );
}

