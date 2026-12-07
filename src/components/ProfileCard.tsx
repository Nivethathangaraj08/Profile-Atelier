import { Check, Code2, Copy, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import type { ProfileData } from '../types/profile';
import { PROFILE_LIMITS } from '../types/profile';
import { ProfilePortrait } from './ProfilePortrait';

interface ProfileCardProps {
  profile: ProfileData;
  isNew?: boolean;
}

function extractHostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return 'https';
  }
}

function formatTimestamp(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      month: 'short',
      day: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return 'Just now';
  }
}

export function ProfileCard({ profile, isNew = false }: ProfileCardProps) {
  const [showJson, setShowJson] = useState(false);
  const [copied, setCopied] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const hostname = extractHostname(profile.imageUrl);
  const formattedTime = formatTimestamp(profile.createdAt);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(profile, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article
      aria-label={`Profile card for ${profile.name}`}
      className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition-opacity duration-200 sm:p-8"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <ProfilePortrait
          key={profile.imageUrl}
          name={profile.name}
          imageUrl={profile.imageUrl}
          sizeClassName="w-24 h-24 sm:w-32 sm:h-32"
          onImageStatusChange={setImageFailed}
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500">
            <span>{isNew ? 'Generated Profile' : 'Saved Profile'}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formattedTime}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate font-mono text-[11px]">{hostname}</span>
          </div>

          <h2 className="mt-2 break-words text-2xl font-semibold tracking-tight text-zinc-950 [text-wrap:balance] sm:text-3xl">
            {profile.name}
          </h2>

          <p className="mt-3 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-zinc-700">
            {profile.bio}
          </p>

          {imageFailed && (
            <p className="mt-3 text-xs text-amber-700">
              Portrait image could not be fetched from that URL; displaying monogram fallback.
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100 pt-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500">
          <span className="font-mono tabular-nums">
            {profile.bio.length} / {PROFILE_LIMITS.maxBioLength} bio chars
          </span>
          <span aria-hidden="true">·</span>
          <span>Text escaped safely</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={profile.imageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open Image URL</span>
          </a>

          <button
            type="button"
            onClick={() => setShowJson((prev) => !prev)}
            aria-expanded={showJson}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showJson ? 'Hide JSON' : 'Inspect JSON'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyJson}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy JSON</span>
              </>
            )}
          </button>
        </div>
      </div>

      {showJson && (
        <div className="mt-4 overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-950 p-4 text-xs text-zinc-100">
          <pre className="font-mono leading-relaxed">
            <code>{JSON.stringify(profile, null, 2)}</code>
          </pre>
        </div>
      )}
    </article>
  );
}
