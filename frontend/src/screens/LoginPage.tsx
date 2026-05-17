import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowLeftRight, Handshake, Lock, Mail, Repeat2, ShieldCheck, Users } from 'lucide-react';
<<<<<<< HEAD
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api';
=======
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, type User } from '../api';
>>>>>>> 8946d2c18f898ee0252c0d5c2688a022c8faf331
import { setCurrentUser } from '../session';

export function LoginPage() {
  const navigate = useNavigate();
<<<<<<< HEAD
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
=======
  const [email, setEmail] = useState('ssafy1@example.com');
  const [password, setPassword] = useState('ssafyrelay');
>>>>>>> 8946d2c18f898ee0252c0d5c2688a022c8faf331
  const [error, setError] = useState('');

  const { data: mockUsers = [] } = useQuery({
    queryKey: ['mock-users'],
    queryFn: async () => (await api.get<User[]>('/users/mock')).data,
    retry: 1,
    staleTime: 60_000,
  });

  const { mutate: login, isPending } = useMutation({
    mutationFn: async () => {
      const form = new URLSearchParams();
      form.append('username', email);
      form.append('password', password);
      const { data } = await api.post('/users/login', form);
      return data;
    },
    onSuccess: async (data) => {
      const { data: user } = await api.get('/users/me', {
        headers: { Authorization: `Bearer ${data.access_token}` },
      });
      setCurrentUser(user, data.access_token);
      // AuthGuard가 넘겨준 원래 경로가 있으면 그곳으로, 없으면 /posts
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from ?? '/posts', { replace: true });
    },
    onError: () => {
      const mockUser = mockUsers[0];
      if (mockUser) {
        setCurrentUser(mockUser, 'mock-dev-token');
        navigate('/posts');
        return;
      }
      setError('이메일 또는 비밀번호가 올바르지 않습니다.');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    login();
  };

  const clearErrorOnChange = <T,>(setter: (v: T) => void) => (v: T) => {
    if (error) setError('');
    setter(v);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4 py-8 text-[#111827] md:py-16">
      <div className="flex w-full max-w-[390px] flex-col items-center md:max-w-[456px]">
        <section className="flex flex-col items-center text-center md:hidden">
          <div className="flex size-20 items-center justify-center rounded-2xl bg-[#2563eb] shadow-sm">
            <ArrowLeftRight aria-hidden="true" className="size-10 text-white" strokeWidth={3} />
          </div>
          <h1 className="mt-7 text-4xl font-extrabold tracking-normal text-[#111827]">싸피릴레이</h1>
          <p className="mt-5 text-xl font-medium leading-relaxed text-[#1f2937]">SSAFY 학생을 위한 양도 마켓플레이스</p>
        </section>

        <section className="mt-20 w-full overflow-hidden rounded-lg border border-[#cbd5e1] bg-white shadow-sm md:mt-0">
          <form className="px-7 py-7 sm:px-8 md:px-10 md:pb-10 md:pt-20" onSubmit={handleSubmit}>
            <div className="hidden text-center md:block">
              <h1 className="text-4xl font-extrabold tracking-normal text-[#1d4ed8]">싸피릴레이</h1>
              <p className="mt-5 text-lg font-medium leading-relaxed text-[#64748b]">SSAFY 학생을 위한 양도 마켓플레이스</p>
            </div>

            <div className="space-y-7 md:mt-9 md:space-y-5">
              <label className="block">
                <span className="block text-lg font-bold text-[#111827] md:text-base">이메일</span>
                <span className="mt-3 flex h-14 items-center gap-3 rounded-md border border-[#cbd5e1] bg-white px-4 text-lg text-[#111827] md:mt-2 md:h-12 md:text-base">
                  <Mail aria-hidden="true" className="size-6 shrink-0 text-[#64748b] md:hidden" />
                  <input
                    autoComplete="email"
                    className="min-w-0 flex-1 border-0 bg-transparent p-0 text-lg outline-none md:text-base"
                    disabled={isPending}
                    name="email"
                    onChange={(e) => clearErrorOnChange(setEmail)(e.target.value)}
                    placeholder="이메일을 입력하세요"
                    required
                    type="email"
                    value={email}
                  />
                </span>
              </label>

              <label className="block">
                <span className="block text-lg font-bold text-[#111827] md:text-base">비밀번호</span>
                <span className="mt-3 flex h-14 items-center gap-3 rounded-md border border-[#cbd5e1] bg-white px-4 text-lg text-[#111827] md:mt-2 md:h-12 md:text-base">
                  <Lock aria-hidden="true" className="size-6 shrink-0 text-[#64748b] md:hidden" />
                  <input
                    autoComplete="current-password"
                    className="min-w-0 flex-1 border-0 bg-transparent p-0 text-lg tracking-[0.18em] outline-none md:text-base"
                    disabled={isPending}
                    name="password"
                    onChange={(e) => clearErrorOnChange(setPassword)(e.target.value)}
                    placeholder="비밀번호를 입력하세요"
                    required
                    type="password"
                    value={password}
                  />
                </span>
              </label>

              {error && (
                <p className="text-sm text-red-500">{error}</p>
              )}

              <button
                className="flex h-14 w-full items-center justify-center rounded-md bg-[#2563eb] text-lg font-bold text-white shadow-sm transition hover:bg-[#1d4ed8] focus:outline-none focus:ring-4 focus:ring-[#2563eb]/20 disabled:cursor-not-allowed disabled:bg-[#93c5fd] md:mt-1 md:h-12 md:text-base"
                disabled={isPending}
                type="submit"
              >
                {isPending ? '로그인 중...' : '로그인'}
              </button>
            </div>

            <div className="mt-8 flex items-center justify-between gap-4 text-sm sm:text-base md:justify-center md:gap-5 md:text-sm">
              <button className="text-[#334155] hover:text-[#2563eb]" type="button">
                비밀번호 찾기
              </button>
              <span className="hidden h-4 w-px bg-[#e2e8f0] md:block" />
              <div className="flex min-w-0 items-center gap-1 text-[#cbd5e1] md:text-[#64748b]">
                <span className="truncate md:hidden">계정이 없으신가요?</span>
                <button
                  className="shrink-0 font-bold text-[#2563eb] hover:text-[#1d4ed8]"
                  onClick={() => navigate('/register')}
                  type="button"
                >
                  회원가입
                </button>
              </div>
            </div>
          </form>

          <div className="hidden border-t border-[#e2e8f0] bg-[#eef4ff] px-10 py-5 md:flex md:items-center md:justify-center md:gap-4">
            <span className="flex size-10 items-center justify-center rounded-xl border border-[#cbd5e1] bg-white text-[#0f766e] shadow-sm">
              <ShieldCheck aria-hidden="true" className="size-5" />
            </span>
            <span className="text-sm font-medium text-[#475569]">함께 나누는 성장의 가치, SSAFY릴레이</span>
          </div>
        </section>

        <section className="mt-12 flex w-full items-center justify-center gap-3 rounded-full border border-[#cbd5e1] bg-[#eef4ff] px-4 py-3 text-center text-base font-medium text-[#334155] md:hidden">
          <ShieldCheck aria-hidden="true" className="size-6 shrink-0 text-[#0f766e]" />
          <span>SSAFY 교육생 인증 후 이용 가능한 안전한 마켓</span>
        </section>

        <section className="mt-8 flex flex-col items-center gap-4 text-center md:hidden">
          <div className="flex -space-x-2">
            <img alt="" className="size-10 rounded-full border-2 border-[#f8fafc] object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80" />
            <img alt="" className="size-10 rounded-full border-2 border-[#f8fafc] object-cover" src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80" />
            <img alt="" className="size-10 rounded-full border-2 border-[#f8fafc] object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80" />
          </div>
          <p className="text-base leading-relaxed text-[#64748b]">이미 2,400명 이상의 교육생이 함께하고 있습니다</p>
        </section>

        <section className="mt-11 hidden items-center justify-center gap-11 text-[#e2e8f0] md:flex">
          <Handshake aria-hidden="true" className="size-11" strokeWidth={2.6} />
          <Users aria-hidden="true" className="size-11" strokeWidth={2.6} />
          <Repeat2 aria-hidden="true" className="size-11" strokeWidth={2.6} />
        </section>

        <p className="mt-20 text-center text-sm font-semibold text-[#cbd5e1] md:hidden">© 2024 SSAFY Relay Market. All rights reserved.</p>
      </div>
    </main>
  );
}