/** 게시글 상세 뒤로가기 목적지 (React Router location.state) */
export type PostDetailLocationState = {
  from?: string;
};

export const POST_LIST_PATH = '/posts';
export const MY_POSTS_PATH = '/my-posts';
export const SAVED_POSTS_PATH = '/saved';

export function postDetailBackState(from: string): PostDetailLocationState {
  return { from };
}

export function resolvePostDetailBack(
  state: PostDetailLocationState | null | undefined,
  fallback: string = POST_LIST_PATH,
): string {
  const from = state?.from;
  if (typeof from === 'string' && from.startsWith('/')) return from;
  return fallback;
}

export function chatRoomPath(roomId: number | string) {
  return `/chats/${roomId}`;
}
