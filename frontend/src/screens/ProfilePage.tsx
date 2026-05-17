import { useQuery } from '@tanstack/react-query';
import {
  BadgeCheck,
  ChevronRight,
  FileText,
  Heart,
  LogOut,
  MessageSquareText,
} from 'lucide-react';
import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, type ChatRoom, type PostListItem, type User } from '../api';
import { useFavorites } from '../favorites';
import { APP_COPYRIGHT, APP_NAME } from '../brand';
import { CARD_SURFACE, PAGE_DESKTOP_TITLE, PAGE_MAIN } from '../layout';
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
  const { data: favorites = [] } = useFavorites(null, Boolean(userId));
  const savedCount = favorites.length;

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


  const profile = user ? parseNickname(user.nickname) : null;
  const displayName = profile?.displayName ?? getCurrentUserNickname() ?? '김싸피';
  const cohort = profile?.cohort ?? '구미 12기';
  const email = user?.email ?? 'ssafy@example.com';
  const avatarUrl = userId ? (AVATARS[userId] ?? DEFAULT_AVATAR) : DEFAULT_AVATAR;

  function handleLogout() {
    clearCurrentUser();
    navigate('/login', { replace: true });
  }

  const menuItems: MenuItem[] = [
    { label: '내 게시글 관리', to: '/my-posts', icon: FileText },
    { label: '찜한 글', to: '/saved', icon: Heart },
    { label: '채팅', to: '/chats', icon: MessageSquareText },
    { label: '로그아웃', icon: LogOut, danger: true, onClick: handleLogout },
  ];

  return (
    <main className={`relative ${PAGE_MAIN}`}>
      <h1 className={PAGE_DESKTOP_TITLE}>내 정보</h1>

      <section className="mt-3 rounded-lg border border-[#cbd5e1] bg-white p-4 shadow-sm md:mt-8 md:p-8">
        <ProfileSummaryCard
          avatarUrl={avatarUrl}
          cohort={cohort}
          displayName={displayName}
          email={email}
          loading={userLoading}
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

      <section className={`mt-3 md:mt-6 ${CARD_SURFACE}`}>
        <MenuGroup items={menuItems} title="메뉴" />
      </section>

      <p className="mt-8 hidden text-center text-sm text-[#94a3b8] md:block">
        버전 1.2.4 ({APP_NAME})
      </p>
      <footer className="mt-10 pb-2 text-center text-xs leading-relaxed text-[#94a3b8] md:hidden">
        <p>{APP_NAME} v1.2.0</p>
        <p>{APP_COPYRIGHT}</p>
      </footer>

    </main>
  );
}

function ProfileSummaryCard({
  avatarUrl,
  displayName,
  cohort,
  email,
  loading,
}: {
  avatarUrl: string;
  displayName: string;
  cohort: string;
  email: string;
  loading: boolean;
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
      className={`rounded-lg border border-[#cbd5e1] bg-white px-2 py-3 text-center shadow-sm md:px-4 md:py-5 ${className ?? ''}`}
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
