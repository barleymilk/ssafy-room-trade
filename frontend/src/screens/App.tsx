import { MessageCircle, Plus, User } from 'lucide-react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { getCurrentUserNickname } from '../session';

export function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const nickname = getCurrentUserNickname();
  const isLoginPage = location.pathname === '/login';

  return (
    <div>
      {!isLoginPage && (
        <header className="border-b border-stone-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Link to="/posts" className="text-xl font-bold text-emerald-800">
              싸피릴레이
            </Link>
            <nav className="flex items-center gap-2">
              <Link className="rounded-md px-3 py-2 text-sm hover:bg-stone-100" to="/chats">
                <MessageCircle className="mr-1 inline size-4" />
                채팅
              </Link>
              <Link className="rounded-md bg-emerald-700 px-3 py-2 text-sm text-white hover:bg-emerald-800" to="/posts/new">
                <Plus className="mr-1 inline size-4" />
                글쓰기
              </Link>
              <button
                className="rounded-md px-3 py-2 text-sm hover:bg-stone-100"
                onClick={() => navigate('/login')}
                type="button"
              >
                <User className="mr-1 inline size-4" />
                {nickname ?? '로그인'}
              </button>
            </nav>
          </div>
        </header>
      )}
      <Outlet />
    </div>
  );
}
