import { useQuery } from '@tanstack/react-query';
<<<<<<< HEAD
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
=======
import {
  BadgeCheck,
  ChevronRight,
  FileText,
  Heart,
  LogOut,
  MessageSquareText,
  Settings,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api, type ChatRoom, type PostListItem, type User } from '../api';
import { getSavedPostIds, SAVED_POSTS_CHANGED } from '../favorites';
import { clearCurrentUser, getCurrentUserId, getCurrentUserNickname } from '../session';

const AVATARS: Record<string, string> = {
  user_1: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80',
  user_2: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80',
  user_3: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=240&q=80',
};

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=240&q=80';

function parseNickname(nickname: string) {
  const match = nickname.match(/^(구미 \d+기)\s+(.+)$/);
  return {
    cohort: match?.[1] ?? '구미',
    displayName: match?.[2] ?? nickname,
  };
}

type MenuItem = {
  label: string;
  to?: string;
  icon: typeof FileText;
  danger?: boolean;
  onClick?: () => void;
};

export function ProfilePage() {
  const navigate = useNavigate();
  const userId = getCurrentUserId();
  const [toast, setToast] = useState<string | null>(null);
  const [savedCount, setSavedCount] = useState(() => getSavedPostIds(userId).length);

  useEffect(() => {
    function syncSaved() {
      setSavedCount(getSavedPostIds(userId).length);
    }
    syncSaved();
    window.addEventListener(SAVED_POSTS_CHANGED, syncSaved);
    return () => window.removeEventListener(SAVED_POSTS_CHANGED, syncSaved);
  }, [userId]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['me', userId],
    queryFn: async () => (await api.get<User>('/users/me')).data,
    enabled: Boolean(userId),
  });

  const { data: myPosts = [] } = useQuery({
    queryKey: ['my-posts-profile'],
    queryFn: async () => (await api.get<PostListItem[]>('/posts/mine')).data,
    enabled: Boolean(userId),
  });

  const { data: chatRooms = [] } = useQuery({
    queryKey: ['chatrooms-profile'],
    queryFn: async () => (await api.get<ChatRoom[]>('/chatrooms')).data,
    enabled: Boolean(userId),
  });

  const stats = useMemo(() => {
    const reserved = myPosts.filter((post) => post.status === 'RESERVED').length;
    const done = myPosts.filter((post) => post.status === 'DONE').length;
    const ongoing = reserved + chatRooms.length;
    const manner = (36.5 + done * 0.05).toFixed(1);
    const trust = Math.min(99, Math.round(72 + done * 2 + Math.min(savedCount, 20)));
    return {
      postCount: myPosts.length,
      savedCount,
      ongoing,
      done,
      manner,
      trust,
    };
  }, [myPosts, savedCount, chatRooms.length]);

  if (!userId) {
    return <Navigate replace to="/login" />;
  }

  const profile = user ? parseNickname(user.nickname) : null;
  const displayName = profile?.displayName ?? getCurrentUserNickname() ?? '김싸피';
  const cohort = profile?.cohort ?? '구미 12기';
  const email = user?.email ?? 'ssafy@example.com';
  const avatarUrl = AVATARS[userId] ?? DEFAULT_AVATAR;

  function handleLogout() {
    clearCurrentUser();
    navigate('/login', { replace: true });
  }

  const activityItems: MenuItem[] = [
    { label: '내 게시글 관리', to: '/my-posts', icon: FileText },
    { label: '찜한 글', to: '/saved', icon: Heart },
    { label: '채팅', to: '/chats', icon: MessageSquareText },
  ];

  const systemItems: MenuItem[] = [
    {
      label: '알림 설정',
      icon: Settings,
      onClick: () => setToast('알림 설정은 준비 중입니다.'),
    },
    { label: '로그아웃', icon: LogOut, danger: true, onClick: handleLogout },
  ];

  return (
    <main className="relative min-h-[calc(100vh-121px)] bg-[#f8fafc] px-3 py-4 text-[#111827] md:mx-auto md:min-h-[calc(100vh-93px)] md:max-w-[1280px] md:px-12 md:py-12 lg:px-16 xl:px-20">
      <h1 className="text-2xl font-extrabold tracking-normal text-[#111827] md:text-5xl">내 정보</h1>

      <section className="mt-4 rounded-xl border border-[#e2e8f0] bg-white p-4 shadow-sm md:mt-8 md:p-8">
        <ProfileSummaryCard
          avatarUrl={avatarUrl}
          cohort={cohort}
          displayName={displayName}
          email={email}
          loading={userLoading}
          onEdit={() => setToast('프로필 수정은 준비 중입니다.')}
        />
      </section>

      <section className="mt-4 grid grid-cols-3 gap-2 md:mt-6 md:gap-4">
        <StatCard className="md:hidden" label="내 게시글" value={String(stats.postCount)} />
        <StatCard className="md:hidden" label="찜한 목록" value={String(stats.savedCount)} />
        <StatCard
          className="md:hidden"
          label="신뢰도"
          value={`${stats.trust}%`}
          valueClassName="text-[#16a34a]"
        />
        <StatCard className="hidden md:block" label="진행중인 거래" value={String(stats.ongoing)} />
        <StatCard className="hidden md:block" label="매너 온도" value={`${stats.manner}°C`} />
        <StatCard className="hidden md:block" label="완료 거래" value={String(stats.done)} />
      </section>

      <section className="mt-4 overflow-hidden rounded-xl border border-[#e2e8f0] bg-white shadow-sm md:mt-6">
        <div className="md:hidden">
          <MenuGroup items={activityItems} title="활동 관리" />
          <div className="border-t border-[#e2e8f0]" />
          <MenuGroup items={systemItems} title="시스템" />
        </div>

        <ul className="hidden md:block">
          {[...activityItems, ...systemItems].map((item, index, list) => (
            <MenuRow key={item.label} item={item} showDivider={index < list.length - 1} />
          ))}
        </ul>
      </section>

      <p className="mt-8 hidden text-center text-sm text-[#94a3b8] md:block">
        버전 1.2.4 (SSAFY Gumi Campus)
      </p>
      <footer className="mt-10 pb-2 text-center text-xs leading-relaxed text-[#94a3b8] md:hidden">
        <p>싸피릴레이 v1.2.0</p>
        <p>© 2024 SSAFY Relay. All rights reserved.</p>
      </footer>

      {toast && (
        <div
          className="fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 sm:bottom-6"
          role="status"
        >
          <p className="max-w-sm rounded-lg bg-[#111827] px-4 py-3 text-center text-sm font-medium text-white shadow-lg">
            {toast}
          </p>
        </div>
      )}
    </main>
  );
}

function ProfileSummaryCard({
  avatarUrl,
  displayName,
  cohort,
  email,
  loading,
  onEdit,
}: {
  avatarUrl: string;
  displayName: string;
  cohort: string;
  email: string;
  loading: boolean;
  onEdit: () => void;
}) {
  return (
    <div className="flex flex-col items-center md:flex-row md:items-start md:gap-6">
      <div className="relative mx-auto size-24 shrink-0 md:mx-0 md:size-28">
        <img alt="" className="size-full rounded-xl object-cover" src={avatarUrl} />
        <span className="absolute -bottom-1 -right-1 flex size-7 items-center justify-center rounded-full bg-[#2563eb] text-white md:hidden">
          <BadgeCheck aria-hidden="true" className="size-4" />
        </span>
      </div>

      <div className="mt-4 flex-1 text-center md:mt-0 md:text-left">
        <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
          <h2 className="text-xl font-bold text-[#111827] md:text-2xl">{loading ? '…' : displayName}</h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#dbeafe] px-2.5 py-0.5 text-xs font-semibold text-[#2563eb] md:hidden">
            <BadgeCheck aria-hidden="true" className="size-3.5" />
            인증됨
          </span>
          <span className="hidden rounded-md bg-[#dbeafe] px-2 py-0.5 text-sm font-semibold text-[#2563eb] md:inline-flex">
            {cohort}
          </span>
        </div>
        <p className="mt-1 text-sm text-[#64748b] md:hidden">{cohort}</p>
        <p className="mt-1 text-sm text-[#64748b] md:mt-2 md:text-base">{loading ? '…' : email}</p>
        <button
          className="mt-4 w-full rounded-lg bg-[#2563eb] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] md:mt-5 md:w-auto md:min-w-[140px]"
          onClick={onEdit}
          type="button"
        >
          프로필 수정
        </button>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  valueClassName,
  className,
}: {
  label: string;
  value: string;
  valueClassName?: string;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-[#e2e8f0] bg-white px-2 py-3 text-center shadow-sm md:px-4 md:py-5 ${className ?? ''}`}
    >
      <p className="text-[10px] font-medium text-[#64748b] md:text-sm">{label}</p>
      <p
        className={`mt-1 text-lg font-bold text-[#111827] md:mt-2 md:text-3xl ${valueClassName ?? ''}`}
      >
        {value}
      </p>
    </div>
  );
}

function MenuGroup({ title, items }: { title: string; items: MenuItem[] }) {
  return (
    <div>
      <h3 className="px-4 pb-1 pt-4 text-xs font-bold uppercase tracking-wide text-[#64748b]">
        {title}
      </h3>
      <ul>
        {items.map((item, index) => (
          <MenuRow key={item.label} item={item} showDivider={index < items.length - 1} />
        ))}
      </ul>
    </div>
  );
}

function MenuRow({ item, showDivider }: { item: MenuItem; showDivider: boolean }) {
  const Icon = item.icon;
  const content = (
    <>
      <span className="flex items-center gap-3">
        <Icon
          aria-hidden="true"
          className={`size-5 ${item.danger ? 'text-[#ef4444]' : 'text-[#64748b]'}`}
        />
        <span
          className={`text-sm font-medium md:text-base ${item.danger ? 'text-[#ef4444]' : 'text-[#111827]'}`}
        >
          {item.label}
        </span>
      </span>
      {!item.danger && <ChevronRight aria-hidden="true" className="size-5 text-[#cbd5e1]" />}
    </>
  );

  const rowClass = `flex w-full items-center justify-between px-4 py-3.5 transition hover:bg-[#f8fafc] md:px-6 md:py-4 ${
    showDivider ? 'border-b border-[#e2e8f0]' : ''
  }`;

  if (item.to) {
    return (
      <li>
        <Link className={rowClass} to={item.to}>
          {content}
        </Link>
      </li>
    );
  }

  return (
    <li>
      <button className={rowClass} onClick={item.onClick} type="button">
        {content}
      </button>
    </li>
  );
}
>>>>>>> 8946d2c18f898ee0252c0d5c2688a022c8faf331
