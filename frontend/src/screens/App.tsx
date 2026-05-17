import { Bell, CircleUserRound, Heart, Home, MessageSquareText, Search, User } from 'lucide-react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { getCurrentUserNickname } from '../session';

export function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const nickname = getCurrentUserNickname();
  const isPostDetail = /^\/posts\/\d+$/.test(location.pathname);
  const hideAppChrome = location.pathname === '/login' || location.pathname === '/posts/new' || isPostDetail;
  const showBottomNav = location.pathname === '/posts' || location.pathname === '/chats';

  return (
    <div className={showBottomNav ? 'bg-[#f8fafc] pb-20 sm:pb-0' : undefined}>
      {!hideAppChrome && <AppHeader nickname={nickname} onProfileClick={() => navigate('/login')} />}
      <Outlet />
      {showBottomNav && <MobileBottomNav pathname={location.pathname} />}
    </div>
  );
}

function AppHeader({ nickname, onProfileClick }: { nickname: string | null; onProfileClick: () => void }) {
  return (
    <header className="border-b border-[#cbd5e1] bg-[#f8fafc]">
      <div className="mx-auto hidden min-h-[92px] max-w-[1280px] items-center justify-between md:flex md:px-12 lg:px-16 xl:px-20">
        <div className="flex items-center gap-8">
          <Link to="/posts" className="text-3xl font-extrabold tracking-normal text-[#0b55d9]">
            싸피릴레이
          </Link>
          <nav className="flex items-center gap-6 text-base font-medium text-[#111827]">
            <Link className="font-bold text-[#0b55d9]" to="/posts">
              홈
            </Link>
            <Link className="hover:text-[#2563eb]" to="/chats">
              채팅
            </Link>
            <Link className="hover:text-[#2563eb]" to="/posts">
              찜
            </Link>
            <button className="hover:text-[#2563eb]" onClick={onProfileClick} type="button">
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
          <Link to="/posts" className="text-lg font-bold">
            SSAFY Relay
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

function MobileBottomNav({ pathname }: { pathname: string }) {
  const items = [
    { label: '홈', to: '/posts', icon: Home, active: pathname === '/posts' },
    { label: '채팅', to: '/chats', icon: MessageSquareText, active: pathname === '/chats' },
    { label: '찜', to: '/posts', icon: Heart, active: false },
    { label: '내 정보', to: '/login', icon: User, active: false },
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
