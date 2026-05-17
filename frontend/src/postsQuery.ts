import type { PostCategory, PostStatus } from './api';

export const POST_SEARCH_PARAM = 'q';

export function getPostSearchKeyword(searchParams: URLSearchParams): string {
  return (searchParams.get(POST_SEARCH_PARAM) ?? '').trim();
}

export function buildPostsHref(
  category: PostCategory | null,
  statuses: PostStatus[] | null,
  searchParams: URLSearchParams,
) {
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (statuses && statuses.length > 0) {
    params.set('status', statuses.join(','));
  }
  const keyword = getPostSearchKeyword(searchParams);
  if (keyword) params.set(POST_SEARCH_PARAM, keyword);
  const query = params.toString();
  return query ? `/posts?${query}` : '/posts';
}
