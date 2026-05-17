import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, type PostCategory, type PostListItem } from './api';

export const favoritesQueryKey = (category?: PostCategory | null) =>
  category ? (['favorites', category] as const) : (['favorites'] as const);

export const favoriteStatusQueryKey = (postId: number) => ['favorite', postId] as const;

export const favoriteIdsQueryKey = ['favoriteIds'] as const;

const LEGACY_STORAGE_PREFIX = 'savedPostIds';
const MIGRATED_KEY = 'favoritesMigrated';

function legacyStorageKey(userId: string) {
  return `${LEGACY_STORAGE_PREFIX}:${userId}`;
}

function readLegacyIds(userId: string): number[] {
  try {
    const raw = localStorage.getItem(legacyStorageKey(userId));
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is number => typeof id === 'number') : [];
  } catch {
    return [];
  }
}

/** localStorage 찜 목록을 서버로 한 번 이전 */
export async function migrateLocalFavorites(userId: string): Promise<void> {
  const flagKey = `${MIGRATED_KEY}:${userId}`;
  if (localStorage.getItem(flagKey)) return;

  const ids = readLegacyIds(userId);
  if (ids.length) {
    await Promise.all(ids.map((id) => api.post(`/favorites/${id}`).catch(() => undefined)));
  }

  localStorage.removeItem(legacyStorageKey(userId));
  localStorage.setItem(flagKey, '1');
}

export function fetchFavorites(category?: PostCategory | null) {
  const params = category ? { category } : undefined;
  return api.get<PostListItem[]>('/favorites', { params }).then((res) => res.data);
}

export function fetchFavoriteStatus(postId: number) {
  return api.get<{ saved: boolean }>(`/favorites/${postId}`).then((res) => res.data.saved);
}

export function fetchFavoriteIds() {
  return api.get<number[]>('/favorites/ids').then((res) => res.data);
}

export function useFavorites(category?: PostCategory | null, enabled = true) {
  return useQuery({
    queryKey: favoritesQueryKey(category),
    queryFn: () => fetchFavorites(category),
    enabled,
  });
}

export function useFavoriteStatus(postId: number | undefined, enabled: boolean) {
  return useQuery({
    queryKey: favoriteStatusQueryKey(postId ?? 0),
    queryFn: () => fetchFavoriteStatus(postId!),
    enabled: enabled && postId != null,
  });
}

export function useFavoriteIds(enabled = true) {
  return useQuery({
    queryKey: favoriteIdsQueryKey,
    queryFn: fetchFavoriteIds,
    enabled,
  });
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ postId, saved }: { postId: number; saved: boolean }) => {
      if (saved) {
        await api.delete(`/favorites/${postId}`);
        return false;
      }
      await api.post(`/favorites/${postId}`);
      return true;
    },
    onSuccess: (_saved, { postId }) => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      queryClient.invalidateQueries({ queryKey: favoriteIdsQueryKey });
      queryClient.invalidateQueries({ queryKey: favoriteStatusQueryKey(postId) });
    },
  });
}
