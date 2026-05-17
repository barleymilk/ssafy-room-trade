const STORAGE_PREFIX = 'savedPostIds';

export const SAVED_POSTS_CHANGED = 'saved-posts-changed';

function storageKey(userId: string) {
  return `${STORAGE_PREFIX}:${userId}`;
}

export function getSavedPostIds(userId: string | null): number[] {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(storageKey(userId));
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is number => typeof id === 'number') : [];
  } catch {
    return [];
  }
}

export function isPostSaved(userId: string | null, postId: number) {
  return getSavedPostIds(userId).includes(postId);
}

export function setPostSaved(userId: string | null, postId: number, saved: boolean) {
  if (!userId) return;
  const ids = getSavedPostIds(userId);
  const next = saved ? (ids.includes(postId) ? ids : [...ids, postId]) : ids.filter((id) => id !== postId);
  localStorage.setItem(storageKey(userId), JSON.stringify(next));
  window.dispatchEvent(new Event(SAVED_POSTS_CHANGED));
}

export function toggleSavedPost(userId: string | null, postId: number) {
  const saved = isPostSaved(userId, postId);
  setPostSaved(userId, postId, !saved);
  return !saved;
}
