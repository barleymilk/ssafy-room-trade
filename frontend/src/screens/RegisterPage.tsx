import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { ArrowLeftRight, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { APP_FOOTER_SLOGAN, APP_NAME, APP_SUBTITLE } from '../brand';
import { setCurrentUser } from '../session';

export function RegisterPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');

  const { mutate: register, isPending } = useMutation({
    mutationFn: async () => {
      // 1) 회원가입
      await api.post('/users/register', { email, nickname, password });

      // 2) 가입 직후 자동 로그인
      const form = new URLSearchParams();
      form.append('username', email);
      form.append('password', password);
      const { data: token } = await api.post('/users/login', form);

      const { data: user } = await api.get('/users/me', {
        headers: { Authorization: `Bearer ${token.access_token}` },
      });
      setCurrentUser(user, token.access_token);
    },
    onSuccess: () => {
      navigate('/posts');
    },
    onError: (err) => {
      if (err instanceof AxiosError) {
        const detail = err.response?.data?.detail;
        if (typeof detail === 'string') {
          setError(detail);
          return;
        }
        // Pydantic 검증 실패 메시지
        if (Array.isArray(detail) && detail.length > 0) {
          setError('입력값을 다시 확인해 주세요.');
          return;
        }
      }
      setError('회원가입에 실패했습니다. 잠시 후 다시 시도해 주세요.');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== passwordConfirm) {
      setError('비밀번호가 일치하지 않습니다.');
      return;
    }
    if (password.length < 8) {
      setError('비밀번호는 8자 이상이어야 합니다.');
      return;
    }
    if (nickname.trim().length < 2) {
      setError('닉네임은 2자 이상이어야 합니다.');
      return;
    }
    register();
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
          <h1 className="mt-7 text-4xl font-extrabold tracking-normal text-[#111827]">{APP_NAME}</h1>
          <p className="mt-5 text-xl font-medium leading-relaxed text-[#1f2937]">{APP_SUBTITLE}</p>
        </section>

        <section className="mt-20 w-full overflow-hidden rounded-lg border border-[#cbd5e1] bg-white shadow-sm md:mt-0">
          <form className="px-7 py-7 sm:px-8 md:px-10 md:pb-10 md:pt-20" onSubmit={handleSubmit}>
            <div className="hidden text-center md:block">
              <h1 className="text-4xl font-extrabold tracking-normal text-[#1d4ed8]">회원가입</h1>
              <p className="mt-5 text-lg font-medium leading-relaxed text-[#64748b]">{APP_SUBTITLE}</p>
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
                <span className="block text-lg font-bold text-[#111827] md:text-base">닉네임</span>
                <span className="mt-3 flex h-14 items-center gap-3 rounded-md border border-[#cbd5e1] bg-white px-4 text-lg text-[#111827] md:mt-2 md:h-12 md:text-base">
                  <User aria-hidden="true" className="size-6 shrink-0 text-[#64748b] md:hidden" />
                  <input
                    autoComplete="nickname"
                    className="min-w-0 flex-1 border-0 bg-transparent p-0 text-lg outline-none md:text-base"
                    disabled={isPending}
                    maxLength={20}
                    name="nickname"
                    onChange={(e) => clearErrorOnChange(setNickname)(e.target.value)}
                    placeholder="예: 구미 12기 김싸피"
                    required
                    type="text"
                    value={nickname}
                  />
                </span>
              </label>

              <label className="block">
                <span className="block text-lg font-bold text-[#111827] md:text-base">비밀번호</span>
                <span className="mt-3 flex h-14 items-center gap-3 rounded-md border border-[#cbd5e1] bg-white px-4 text-lg text-[#111827] md:mt-2 md:h-12 md:text-base">
                  <Lock aria-hidden="true" className="size-6 shrink-0 text-[#64748b] md:hidden" />
                  <input
                    autoComplete="new-password"
                    className="min-w-0 flex-1 border-0 bg-transparent p-0 text-lg tracking-[0.18em] outline-none md:text-base"
                    disabled={isPending}
                    minLength={8}
                    name="password"
                    onChange={(e) => clearErrorOnChange(setPassword)(e.target.value)}
                    placeholder="8자 이상"
                    required
                    type="password"
                    value={password}
                  />
                </span>
              </label>

              <label className="block">
                <span className="block text-lg font-bold text-[#111827] md:text-base">비밀번호 확인</span>
                <span className="mt-3 flex h-14 items-center gap-3 rounded-md border border-[#cbd5e1] bg-white px-4 text-lg text-[#111827] md:mt-2 md:h-12 md:text-base">
                  <Lock aria-hidden="true" className="size-6 shrink-0 text-[#64748b] md:hidden" />
                  <input
                    autoComplete="new-password"
                    className="min-w-0 flex-1 border-0 bg-transparent p-0 text-lg tracking-[0.18em] outline-none md:text-base"
                    disabled={isPending}
                    name="passwordConfirm"
                    onChange={(e) => clearErrorOnChange(setPasswordConfirm)(e.target.value)}
                    placeholder="비밀번호를 한 번 더 입력하세요"
                    required
                    type="password"
                    value={passwordConfirm}
                  />
                </span>
              </label>

              {error && <p className="text-sm text-red-500">{error}</p>}

              <button
                className="flex h-14 w-full items-center justify-center rounded-md bg-[#2563eb] text-lg font-bold text-white shadow-sm transition hover:bg-[#1d4ed8] focus:outline-none focus:ring-4 focus:ring-[#2563eb]/20 disabled:cursor-not-allowed disabled:bg-[#93c5fd] md:mt-1 md:h-12 md:text-base"
                disabled={isPending}
                type="submit"
              >
                {isPending ? '가입 중...' : '회원가입'}
              </button>
            </div>

            <div className="mt-8 flex items-center justify-center gap-1 text-sm text-[#64748b] sm:text-base md:text-sm">
              <span>이미 계정이 있으신가요?</span>
              <button
                className="font-bold text-[#2563eb] hover:text-[#1d4ed8]"
                onClick={() => navigate('/login')}
                type="button"
              >
                로그인
              </button>
            </div>
          </form>

          <div className="hidden border-t border-[#e2e8f0] bg-[#eef4ff] px-10 py-5 md:flex md:items-center md:justify-center md:gap-4">
            <span className="flex size-10 items-center justify-center rounded-xl border border-[#cbd5e1] bg-white text-[#0f766e] shadow-sm">
              <ShieldCheck aria-hidden="true" className="size-5" />
            </span>
            <span className="text-sm font-medium text-[#475569]">{APP_FOOTER_SLOGAN}</span>
          </div>
        </section>

        <section className="mt-12 flex w-full items-center justify-center gap-3 rounded-full border border-[#cbd5e1] bg-[#eef4ff] px-4 py-3 text-center text-base font-medium text-[#334155] md:hidden">
          <ShieldCheck aria-hidden="true" className="size-6 shrink-0 text-[#0f766e]" />
          <span>SSAFY 교육생 인증 후 이용 가능한 안전한 마켓</span>
        </section>
      </div>
    </main>
  );
}