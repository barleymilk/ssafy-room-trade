import type { ReactElement } from 'react';
import { Bell, CircleUserRound, Heart, Home, MessageSquareText, Search, User } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate, useRoutes } from 'react-router-dom';
<<<<<<< HEAD
import { getCurrentUserNickname, isLoggedIn } from '../session';
=======
import { getCurrentUserId, getCurrentUserNickname } from '../session';
>>>>>>> 8946d2c18f898ee0252c0d5c2688a022c8faf331
import { ChatListPage } from './ChatListPage';
import { ChatRoomPage } from './ChatRoomPage';
import { LoginPage } from './LoginPage';
import { NewPostPage } from './NewPostPage';
import { PostDetailPage } from './PostDetailPage';
import { PostListPage } from './PostListPage';
<<<<<<< HEAD
import { ProfilePage } from './ProfilePage';
import { RegisterPage } from './RegisterPage';
=======
import { MyPostsPage } from './MyPostsPage';
import { ProfilePage } from './ProfilePage';
>>>>>>> 8946d2c18f898ee0252c0d5c2688a022c8faf331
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

/** 로그인된 사용자만 접근 가능. 비로그인이면 /login으로 보내고 원래 가려던 곳을 state로 전달. */
function AuthGuard({ children }: { children: ReactElement }) {
  const location = useLocation();
  if (!isLoggedIn()) {
    return <Navigate replace state={{ from: location.pathname + location.search }} to="/login" />;
  }
  return children;
}

/** 비로그인 사용자만 접근 가능. 이미 로그인됐으면 /posts로. */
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
  const isPostDetail = /^\/posts\/\d+$/.test(location.pathname);
  const isChatRoom = /^\/chats\/\d+$/.test(location.pathname);
  const hideAppChrome =
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/posts/new' ||
    isPostDetail ||
    isChatRoom;
  const showBottomNav =
    location.pathname === '/posts' ||
    location.pathname === '/chats' ||
    location.pathname === '/saved' ||
<<<<<<< HEAD
=======
    location.pathname === '/my-posts' ||
>>>>>>> 8946d2c18f898ee0252c0d5c2688a022c8faf331
    location.pathname === '/profile';

  const page = useRoutes([
    { index: true, element: <Navigate replace to="/posts" /> },
<<<<<<< HEAD
    { path: 'login', element: <GuestGuard><LoginPage /></GuestGuard> },
    { path: 'register', element: <GuestGuard><RegisterPage /></GuestGuard> },
    { path: 'posts', element: <AuthGuard><PostListPage /></AuthGuard> },
    { path: 'posts/new', element: <AuthGuard><NewPostPage /></AuthGuard> },
    { path: 'posts/:postId', element: <AuthGuard><PostDetailPage /></AuthGuard> },
    { path: 'saved', element: <AuthGuard><SavedPostsPage /></AuthGuard> },
    { path: 'chats', element: <AuthGuard><ChatListPage /></AuthGuard> },
    { path: 'chats/:roomId', element: <AuthGuard><ChatRoomPage /></AuthGuard> },
    { path: 'profile', element: <AuthGuard><ProfilePage /></AuthGuard> },
=======
    { path: 'login', element: <LoginPage /> },
    { path: 'posts', element: <PostListPage /> },
    { path: 'posts/new', element: <NewPostPage /> },
    { path: 'posts/:postId', element: <PostDetailPage /> },
    { path: 'saved', element: <SavedPostsPage /> },
    { path: 'my-posts', element: <MyPostsPage /> },
    { path: 'profile', element: <ProfilePage /> },
    { path: 'chats', element: <ChatListPage /> },
    { path: 'chats/:roomId', element: <ChatRoomPage /> },
>>>>>>> 8946d2c18f898ee0252c0d5c2688a022c8faf331
    { path: '*', element: <NotFoundPage /> },
  ]);

  return (
    <div className={showBottomNav ? 'bg-[#f8fafc] pb-20 sm:pb-0' : undefined}>
      {!hideAppChrome && (
        <AppHeader
          nickname={nickname}
<<<<<<< HEAD
          onProfileClick={() => navigate('/profile')}
          pageTitle={location.pathname === '/saved' ? '찜한 글' : undefined}
=======
          onProfileClick={() => navigate(getCurrentUserId() ? '/profile' : '/login')}
          pageTitle={
            location.pathname === '/saved'
              ? '찜한 글'
              : location.pathname === '/my-posts'
                ? '내 게시글 관리'
                : location.pathname === '/profile'
                  ? '내 정보'
                  : undefined
          }
>>>>>>> 8946d2c18f898ee0252c0d5c2688a022c8faf331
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
<<<<<<< HEAD
              className={headerNavLinkClass(pathname === '/profile')}
=======
              className={
                pathname === '/profile'
                  ? 'rounded-lg bg-[#eef4ff] px-3 py-1.5 font-bold text-[#0b55d9]'
                  : headerNavLinkClass(pathname === '/login')
              }
>>>>>>> 8946d2c18f898ee0252c0d5c2688a022c8faf331
              onClick={onProfileClick}
              type="button"
            >
              내 정보
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-7">
          <label className="flex h-16 w-[310px] items-center gap-4 rounded-lg border border-[#cbd5e1] bg-[#eef4ff] px-5 text-[#64748b]">
            <Search aria-hidden="true" className="size-6 shrink-0" />
            <input
              aria-label="검색"
              className="min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-[#64748b]"
              placeholder="검색어를 입력하세요"
              type="search"
            />
          </label>
          <Bell aria-hidden="true" className="size-7 text-[#111827]" />
          <MessageSquareText aria-hidden="true" className="size-7 text-[#111827]" />
          <CircleUserRound aria-hidden="true" className="size-8 text-[#111827]" />
        </div>
      </div>

      <div className="bg-[#2563eb] px-3 pb-2 pt-2 md:hidden">
        <div className="flex items-center justify-between text-white">
          <Link
            className="text-lg font-bold"
            to={
              pageTitle === '찜한 글'
                ? '/saved'
                : pageTitle === '내 게시글 관리'
                  ? '/my-posts'
                  : pageTitle === '내 정보'
                    ? '/profile'
                    : '/posts'
            }
          >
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
        <label className="mt-2 flex h-9 items-center gap-2 rounded-sm bg-white px-3 text-[#64748b]">
          <Search aria-hidden="true" className="size-4 shrink-0" />
          <input
            aria-label="검색"
            className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-[#64748b]"
            placeholder="방이나 필요한 물건을 검색해보세요"
            type="search"
          />
        </label>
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
<<<<<<< HEAD
    { label: '내 정보', to: '/profile', icon: User, active: pathname === '/profile' },
=======
    {
      label: '내 정보',
      to: getCurrentUserId() ? '/profile' : '/login',
      icon: User,
      active: pathname === '/profile' || pathname === '/login',
    },
>>>>>>> 8946d2c18f898ee0252c0d5c2688a022c8faf331
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e2e8f0] bg-white px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(15,23,42,0.08)] sm:hidden">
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