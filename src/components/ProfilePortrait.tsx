import { useState } from 'react';

interface ProfilePortraitProps {
  name: string;
  imageUrl: string;
  sizeClassName?: string;
  onImageStatusChange?: (failed: boolean) => void;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function isSafeHttpsUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function ProfilePortrait({
  name,
  imageUrl,
  sizeClassName = 'w-28 h-28 sm:w-32 sm:h-32',
  onImageStatusChange,
}: ProfilePortraitProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const safeSrc = isSafeHttpsUrl(imageUrl) ? imageUrl : null;
  const hasError = !safeSrc || failedSrc === safeSrc;

  return (
    <div
      className={`${sizeClassName} relative shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100`}
    >
      {!hasError && safeSrc ? (
        <img
          src={safeSrc}
          alt={`${name} portrait`}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
          onLoad={() => {
            if (failedSrc !== null) {
              setFailedSrc(null);
            }
            onImageStatusChange?.(false);
          }}
          onError={() => {
            setFailedSrc(safeSrc);
            onImageStatusChange?.(true);
          }}
        />
      ) : (
        <div
          className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-100 via-zinc-200/70 to-zinc-200 text-zinc-700"
          aria-label={`${name} monogram fallback`}
        >
          <span className="font-display text-2xl font-semibold tracking-tight">
            {getInitials(name)}
          </span>
        </div>
      )}
    </div>
  );
}
