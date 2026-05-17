import { useQuery } from '@tanstack/react-query';
import { LogOut, Mail, UserCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import type { User } from '../api';
import { clearCurrentUser, getCurrentUserNickname } from '../session';

export function ProfilePage() {
  const navigate = useNavigate();
  const nickname = getCurrentUserNickname();

  // /users/me 호출로 최신 프로필 가져오기 (이메일은 localStorage에 없음)
  const { data: me, isLoading } = useQuery<User>({
    queryKey: ['me'],
    queryFn: async () => {
      const { data } = await api.get('/users/me');
      return data;
    },
    staleTime: 60_000,
  });

  const handleLogout = () => {
    clearCurrentUser();
    navigate('/login', { replace: true });
  };

  return (
    <main className="mx-auto max-w-[640px] px-4 py-8 md:py-12">
      <h1 className="text-2xl font-bold text-[#111827]">내 정보</h1>

      <section className="mt-6 overflow-hidden rounded-lg border border-[#cbd5e1] bg-white shadow-sm">
        <div className="flex items-center gap-4 px-6 py-6 md:px-8 md:py-8">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[#eef4ff] text-[#2563eb]">
            <UserCircle aria-hidden="true" className="size-10" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-lg font-bold text-[#111827]">
              {me?.nickname ?? nickname ?? '회원'}
            </p>
            <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-[#64748b]">
              <Mail aria-hidden="true" className="size-4 shrink-0" />
              <span className="truncate">{isLoading ? '불러오는 중...' : me?.email ?? '-'}</span>
            </p>
          </div>
        </div>

        <div className="border-t border-[#e2e8f0] px-6 py-4 md:px-8">
          <button
            className="flex w-full items-center justify-center gap-2 rounded-md border border-[#cbd5e1] bg-white px-4 py-3 text-base font-semibold text-[#dc2626] transition hover:bg-[#fef2f2] focus:outline-none focus:ring-4 focus:ring-[#dc2626]/15"
            onClick={handleLogout}
            type="button"
          >
            <LogOut aria-hidden="true" className="size-5" />
            로그아웃
          </button>
        </div>
      </section>
    </main>
  );
}