import { ChevronLeft, ChevronRight, MoreVertical, X } from 'lucide-react';
import { APP_NAME } from '../brand';
import { useEffect } from 'react';

type ImageDetailViewerProps = {
  images: string[];
  index: number;
  open: boolean;
  onClose: () => void;
  onIndexChange: (index: number) => void;
};

export function ImageDetailViewer({
  images,
  index,
  open,
  onClose,
  onIndexChange,
}: ImageDetailViewerProps) {
  const current = images[index] ?? images[0];
  const hasMultiple = images.length > 1;

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft' && hasMultiple) {
        onIndexChange(index > 0 ? index - 1 : images.length - 1);
      }
      if (event.key === 'ArrowRight' && hasMultiple) {
        onIndexChange(index < images.length - 1 ? index + 1 : 0);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, index, images.length, hasMultiple, onClose, onIndexChange]);

  if (!open || !current) return null;

  function goPrev() {
    onIndexChange(index > 0 ? index - 1 : images.length - 1);
  }

  function goNext() {
    onIndexChange(index < images.length - 1 ? index + 1 : 0);
  }

  return (
    <div
      aria-modal="true"
      className="fixed inset-0 z-50 flex flex-col bg-[#0b1220]/95 text-white"
      role="dialog"
    >
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-3 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            aria-label="닫기"
            className="flex size-10 shrink-0 items-center justify-center rounded-md text-white/90 transition hover:bg-white/10"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" className="size-6" />
          </button>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold text-[#60a5fa] md:text-base">{APP_NAME}</p>
            <p className="truncate text-xs text-white/70 md:text-sm">이미지 상세보기</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/90 md:text-sm">
            {index + 1} / {images.length}
          </span>
          <button
            aria-label="더보기"
            className="flex size-10 items-center justify-center rounded-md text-white/90 transition hover:bg-white/10"
            type="button"
          >
            <MoreVertical aria-hidden="true" className="size-5" />
          </button>
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 py-6 md:px-12">
        {hasMultiple && (
          <button
            aria-label="이전 이미지"
            className="absolute left-2 z-10 flex size-11 items-center justify-center rounded-lg bg-black/40 text-white transition hover:bg-black/60 md:left-6 md:size-12"
            onClick={goPrev}
            type="button"
          >
            <ChevronLeft aria-hidden="true" className="size-7" />
          </button>
        )}

        <div className="mx-auto flex max-h-full w-full max-w-3xl items-center justify-center md:max-w-4xl">
          <img
            alt=""
            className="max-h-[min(58vh,640px)] w-full rounded-xl object-contain shadow-2xl"
            src={current}
          />
        </div>

        {hasMultiple && (
          <button
            aria-label="다음 이미지"
            className="absolute right-2 z-10 flex size-11 items-center justify-center rounded-lg bg-black/40 text-white transition hover:bg-black/60 md:right-6 md:size-12"
            onClick={goNext}
            type="button"
          >
            <ChevronRight aria-hidden="true" className="size-7" />
          </button>
        )}
      </div>

      {hasMultiple && (
        <div className="shrink-0 border-t border-white/10 px-4 py-4 md:px-6">
          <div className="mx-auto flex max-w-3xl justify-center gap-2 overflow-x-auto pb-[env(safe-area-inset-bottom)] md:max-w-4xl md:gap-3">
            {images.map((url, imageIndex) => {
              const active = imageIndex === index;
              return (
                <button
                  key={`${url}-${imageIndex}`}
                  aria-current={active ? 'true' : undefined}
                  aria-label={`${imageIndex + 1}번째 이미지`}
                  className={`size-14 shrink-0 overflow-hidden rounded-lg border-2 transition md:size-16 ${
                    active ? 'border-white' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                  onClick={() => onIndexChange(imageIndex)}
                  type="button"
                >
                  <img alt="" className="size-full object-cover" src={url} />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
