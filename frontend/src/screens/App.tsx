import type { ReactElement } from 'react';
import { Bell, CircleUserRound, Heart, Home, MessageSquareText, Search, User } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useRoutes, useSearchParams } from 'react-router-dom';
import { MOBILE_BOTTOM_NAV } from '../layout';
import { POST_SEARCH_PARAM, getPostSearchKeyword } from '../postsQuery';
import { migrateLocalFavorites } from '../favorites';
import { getCurrentUserId, getCurrentUserNickname, isLoggedIn } from '../session';
import { ChatListPage } from './ChatListPage';
import { ChatRoomPage } from './ChatRoomPage';
import { LoginPage } from './LoginPage';
import { MyPostsPage } from './MyPostsPage';
import { NewPostPage } from './NewPostPage';
import { PostDetailPage } from './PostDetailPage';
import { PostListPage } from './PostListPage';
import { ProfilePage } from './ProfilePage';
import { RegisterPage } from './RegisterPage';
import { SavedPostsPage } from './SavedPostsPage';

function NotFoundPage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <p className="text-lg font-semibold">페이지를 찾을 수 없습니다.</p>
      <Link className="text-[#2563eb] underline" to="/posts">
        목록으로 돌아가기
      </Link>
    </main>
  );
}

function AuthGuard({ children }: { children: ReactElement }) {
  const location = useLocation();
  if (!isLoggedIn()) {
    return <Navigate replace state={{ from: location.pathname + location.search }} to="/login" />;
  }
  return children;
}

function GuestGuard({ children }: { children: ReactElement }) {
  if (isLoggedIn()) {
    return <Navigate replace to="/posts" />;
  }
  return children;
}

export function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const nickname = getCurrentUserNickname();

  useEffect(() => {
    const userId = getCurrentUserId();
    if (userId) void migrateLocalFavorites(userId);
  }, []);
  const isPostDetail = /^\/posts\/\d+$/.test(location.pathname);
  const isPostEdit = /^\/posts\/\d+\/edit$/.test(location.pathname);
  const isChatRoom = /^\/chats\/\d+$/.test(location.pathname);
  const hideAppChrome =
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/posts/new' ||
    isPostEdit ||
    isPostDetail ||
    isChatRoom;
  const showBottomNav =
    location.pathname === '/posts' ||
    location.pathname === '/chats' ||
    location.pathname === '/saved' ||
    location.pathname === '/my-posts' ||
    location.pathname === '/profile';

  const page = useRoutes([
    { index: true, element: <Navigate replace to="/posts" /> },
    { path: 'login', element: <GuestGuard><LoginPage /></GuestGuard> },
    { path: 'register', element: <GuestGuard><RegisterPage /></GuestGuard> },
    { path: 'posts', element: <AuthGuard><PostListPage /></AuthGuard> },
    { path: 'posts/new', element: <AuthGuard><NewPostPage /></AuthGuard> },
    { path: 'posts/:postId/edit', element: <AuthGuard><NewPostPage /></AuthGuard> },
    { path: 'posts/:postId', element: <AuthGuard><PostDetailPage /></AuthGuard> },
    { path: 'saved', element: <AuthGuard><SavedPostsPage /></AuthGuard> },
    { path: 'my-posts', element: <AuthGuard><MyPostsPage /></AuthGuard> },
    { path: 'profile', element: <AuthGuard><ProfilePage /></AuthGuard> },
    { path: 'chats', element: <AuthGuard><ChatListPage /></AuthGuard> },
    { path: 'chats/:roomId', element: <AuthGuard><ChatRoomPage /></AuthGuard> },
    { path: '*', element: <NotFoundPage /> },
  ]);

  return (
    <div className={showBottomNav ? 'bg-[#f8fafc] pb-20 sm:pb-0' : undefined}>
      {!hideAppChrome && (
        <AppHeader
          nickname={nickname}
          onProfileClick={() => navigate('/profile')}
          pageTitle={
            location.pathname === '/saved'
              ? '찜한 글'
              : location.pathname === '/my-posts'
                ? '내 게시글 관리'
                : location.pathname === '/profile'
                  ? '내 정보'
                  : location.pathname === '/chats'
                    ? '채팅'
                    : undefined
          }
          pathname={location.pathname}
        />
      )}
      {page}
      {showBottomNav && <MobileBottomNav pathname={location.pathname} />}
    </div>
  );
}

function AppHeader({
  nickname,
  onProfileClick,
  pageTitle,
  pathname,
}: {
  nickname: string | null;
  onProfileClick: () => void;
  pageTitle?: string;
  pathname: string;
}) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isPostsHome = pathname === '/posts';
  const keyword = isPostsHome ? getPostSearchKeyword(searchParams) : '';
  const [searchDraft, setSearchDraft] = useState(keyword);

  useEffect(() => {
    if (isPostsHome) setSearchDraft(keyword);
  }, [isPostsHome, keyword]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = searchDraft.trim();

    if (isPostsHome) {
      const params = new URLSearchParams(searchParams);
      if (term) params.set(POST_SEARCH_PARAM, term);
      else params.delete(POST_SEARCH_PARAM);
      const query = params.toString();
      navigate(query ? `/posts?${query}` : '/posts');
      return;
    }

    navigate(term ? `/posts?${POST_SEARCH_PARAM}=${encodeURIComponent(term)}` : '/posts');
  }

  const mobileTitleLink =
    pageTitle === '찜한 글'
      ? '/saved'
      : pageTitle === '내 게시글 관리'
        ? '/my-posts'
        : pageTitle === '내 정보'
          ? '/profile'
          : '/posts';

  return (
    <header className="border-b border-[#cbd5e1] bg-[#f8fafc]">
      <div className="mx-auto hidden min-h-[92px] max-w-[1280px] items-center justify-between md:flex md:px-12 lg:px-16 xl:px-20">
        <div className="flex items-center gap-8">
          <Link to="/posts" className="text-3xl font-extrabold tracking-normal text-[#0b55d9]">
            싸피릴레이
          </Link>
          <nav className="flex items-center gap-6 text-base font-medium">
            {[
              { label: '홈', to: '/posts', active: pathname === '/posts' },
              { label: '채팅', to: '/chats', active: pathname === '/chats' || pathname.startsWith('/chats/') },
              { label: '찜', to: '/saved', active: pathname === '/saved' },
            ].map(({ label, to, active }) => (
              <Link
                key={label}
                aria-current={active ? 'page' : undefined}
                className={headerNavLinkClass(active)}
                to={to}
              >
                {label}
              </Link>
            ))}
            <button
              className={headerNavLinkClass(pathname === '/profile')}
              onClick={onProfileClick}
              type="button"
            >
              내 정보
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-7">
          <form
            className="flex h-16 w-[310px] items-center gap-4 rounded-lg border border-[#cbd5e1] bg-[#eef4ff] px-5 text-[#64748b]"
            onSubmit={submitSearch}
          >
            <button
              aria-label="검색"
              className="shrink-0 text-[#64748b] transition hover:text-[#2563eb]"
              type="submit"
            >
              <Search aria-hidden="true" className="size-6" />
            </button>
            <input
              aria-label="검색어"
              className="min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-[#64748b]"
              onChange={(event) => setSearchDraft(event.target.value)}
              placeholder="검색어를 입력하세요"
              type="search"
              value={searchDraft}
            />
          </form>
          <Bell aria-hidden="true" className="size-7 text-[#111827]" />
          <MessageSquareText aria-hidden="true" className="size-7 text-[#111827]" />
          <CircleUserRound aria-hidden="true" className="size-8 text-[#111827]" />
        </div>
      </div>

      <div className="bg-[#2563eb] px-3 pb-2 pt-2 md:hidden">
        <div className="flex items-center justify-between text-white">
          <Link className="text-lg font-bold" to={pageTitle ? mobileTitleLink : '/posts'}>
            {pageTitle ?? 'SSAFY Relay'}
          </Link>
          <div className="flex items-center gap-4">
            <Bell aria-hidden="true" className="size-5" />
            <button
              aria-label={nickname ? `${nickname} 프로필` : '로그인'}
              className="size-6 overflow-hidden rounded-full border border-white/60 bg-white/20"
              onClick={onProfileClick}
              type="button"
            >
              <CircleUserRound aria-hidden="true" className="size-full text-white" />
            </button>
          </div>
        </div>
        <form
          className="mt-2 flex h-9 items-center gap-2 rounded-sm bg-white px-3 text-[#64748b]"
          onSubmit={submitSearch}
        >
          <button
            aria-label="검색"
            className="shrink-0 text-[#64748b] transition hover:text-[#2563eb]"
            type="submit"
          >
            <Search aria-hidden="true" className="size-4" />
          </button>
          <input
            aria-label="검색어"
            className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-[#64748b]"
            onChange={(event) => setSearchDraft(event.target.value)}
            placeholder="방이나 필요한 물건을 검색해보세요"
            type="search"
            value={searchDraft}
          />
        </form>
      </div>
    </header>
  );
}

function headerNavLinkClass(active: boolean) {
  return active
    ? 'font-bold text-[#0b55d9]'
    : 'font-medium text-[#111827] transition hover:text-[#2563eb]';
}

function MobileBottomNav({ pathname }: { pathname: string }) {
  const items = [
    { label: '홈', to: '/posts', icon: Home, active: pathname === '/posts' },
    { label: '채팅', to: '/chats', icon: MessageSquareText, active: pathname === '/chats' },
    { label: '찜', to: '/saved', icon: Heart, active: pathname === '/saved' },
    { label: '내 정보', to: '/profile', icon: User, active: pathname === '/profile' },
  ];

  return (
    <nav className={MOBILE_BOTTOM_NAV}>
      <div className="mx-auto grid h-16 max-w-md grid-cols-4">
        {items.map(({ label, to, icon: Icon, active }) => (
          <Link
            key={label}
            aria-current={active ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-1 text-xs font-medium transition ${
              active ? 'text-[#2563eb]' : 'text-[#111827] hover:text-[#2563eb]'
            }`}
            to={to}
          >
            <Icon aria-hidden="true" className="size-5" strokeWidth={active ? 2.6 : 2.2} />
            <span>{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
