import type { LucideIcon } from 'lucide-react';
import {
  Heart,
  ImageOff,
  MapPinOff,
  MessageCircle,
  Package,
  SearchX,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export type StatusAction = {
  label: string;
  to?: string;
  onClick?: () => void;
  variant?: 'primary' | 'outline' | 'error';
};

export type StatusStateProps = {
  kind?: 'empty' | 'error';
  icon: LucideIcon;
  title: string;
  description: string;
  action?: StatusAction;
  className?: string;
  compact?: boolean;
};

export function StatusState({
  kind = 'empty',
  icon: Icon,
  title,
  description,
  action,
  className,
  compact = false,
}: StatusStateProps) {
  const isError = kind === 'error';

  return (
    <div
      className={`mx-auto w-full text-center ${compact ? 'max-w-none' : 'max-w-md'} ${className ?? ''}`}
      role={isError ? 'alert' : 'status'}
    >
      <div
        className={`rounded-xl border border-[#e2e8f0] bg-white shadow-sm ${
          isError ? 'border-l-4 border-l-[#b91c1c]' : ''
        } ${compact ? 'px-4 py-5' : 'px-6 py-10 md:px-8 md:py-12'}`}
      >
        <div
          className={`mx-auto flex size-12 items-center justify-center rounded-lg ${
            isError ? 'bg-[#fef2f2] text-[#dc2626]' : 'bg-[#f1f5f9] text-[#64748b]'
          } ${compact ? 'size-10' : ''}`}
        >
          <Icon aria-hidden="true" className={compact ? 'size-5' : 'size-6'} strokeWidth={2} />
        </div>

        <h2
          className={`mt-4 font-bold text-[#111827] ${compact ? 'text-base' : 'text-lg md:text-xl'}`}
        >
          {title}
        </h2>
        <p className={`mt-2 text-[#64748b] ${compact ? 'text-xs' : 'text-sm md:text-base'}`}>
          {description}
        </p>

        {action && (
          <div className="mt-5">
            <StatusActionButton action={action} isError={isError} />
          </div>
        )}
      </div>
    </div>
  );
}

function StatusActionButton({ action, isError }: { action: StatusAction; isError: boolean }) {
  const variant = action.variant ?? (isError ? 'error' : 'primary');

  const className =
    variant === 'outline'
      ? 'inline-flex items-center justify-center rounded-lg border-2 border-[#2563eb] bg-white px-5 py-2.5 text-sm font-bold text-[#2563eb] transition hover:bg-[#eef4ff] md:px-6 md:py-3 md:text-base'
      : variant === 'error'
        ? 'inline-flex items-center justify-center rounded-lg bg-[#991b1b] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#7f1d1d] md:px-6 md:py-3 md:text-base'
        : 'inline-flex items-center justify-center rounded-lg bg-[#2563eb] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#1d4ed8] md:px-6 md:py-3 md:text-base';

  if (action.to) {
    return (
      <Link className={className} to={action.to}>
        {action.label}
      </Link>
    );
  }

  return (
    <button className={className} onClick={action.onClick} type="button">
      {action.label}
    </button>
  );
}

export const statusPresets = {
  noPosts: {
    kind: 'empty' as const,
    icon: Package,
    title: '아직 등록된 게시글이 없습니다.',
    description: '첫 번째 게시글의 주인공이 되어보세요!',
    action: { label: '게시글 등록하기', to: '/posts/new', variant: 'primary' as const },
  },
  noMyPosts: {
    kind: 'empty' as const,
    icon: Package,
    title: '등록한 게시글이 없습니다.',
    description: '새 게시글을 작성해 양도를 시작해 보세요.',
    action: { label: '게시글 등록하기', to: '/posts/new', variant: 'primary' as const },
  },
  noSearchResults: {
    kind: 'empty' as const,
    icon: SearchX,
    title: '검색 결과가 없습니다.',
    description: '다른 키워드로 검색하거나 필터를 변경해보세요.',
    action: { label: '필터 초기화', variant: 'outline' as const },
  },
  noSaved: {
    kind: 'empty' as const,
    icon: Heart,
    title: '아직 찜한 게시글이 없습니다.',
    description: '관심 있는 게시글의 하트를 눌러보세요.',
    action: { label: '게시글 둘러보기', to: '/posts', variant: 'primary' as const },
  },
  noChats: {
    kind: 'empty' as const,
    icon: MessageCircle,
    title: '아직 문의한 게시글이 없습니다.',
    description: '궁금한 물건이 있다면 채팅으로 문의해보세요.',
  },
  imageUploadFailed: {
    kind: 'error' as const,
    icon: ImageOff,
    title: '이미지를 업로드하지 못했습니다.',
    description: '네트워크 연결 상태를 확인하고 다시 시도해 주세요.',
    action: { label: '다시 시도', variant: 'error' as const },
  },
  addressLookupFailed: {
    kind: 'error' as const,
    icon: MapPinOff,
    title: '주소를 확인하지 못했습니다.',
    description: '위치 권한 설정을 확인하거나 수동으로 입력해 주세요.',
    action: { label: '다시 시도', variant: 'error' as const },
  },
} satisfies Record<string, Omit<StatusStateProps, 'className' | 'compact'>>;

type PresetKey = keyof typeof statusPresets;

export function StatusStatePreset({
  preset,
  className,
  compact,
  onAction,
  actionTo,
}: {
  preset: PresetKey;
  className?: string;
  compact?: boolean;
  onAction?: () => void;
  actionTo?: string;
}) {
  const config = statusPresets[preset];
  const presetAction = 'action' in config ? config.action : undefined;
  const action: StatusAction | undefined = presetAction
    ? {
        label: presetAction.label,
        variant: presetAction.variant,
        onClick: onAction,
        to: actionTo ?? ('to' in presetAction ? presetAction.to : undefined),
      }
    : undefined;

  return (
    <StatusState
      action={action}
      className={className}
      compact={compact}
      description={config.description}
      icon={config.icon}
      kind={config.kind}
      title={config.title}
    />
  );
}
