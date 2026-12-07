import { CheckCircle2, UserSquare2 } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { ProfileCard } from './components/ProfileCard';
import { ProfileForm } from './components/ProfileForm';
import { ProfilePortrait } from './components/ProfilePortrait';
import type {
  ProfileApiErrorResponse,
  ProfileApiSuccessResponse,
  ProfileData,
  ProfileFormValues,
  ProfileValidationErrors,
} from './types/profile';

const INITIAL_VALUES: ProfileFormValues = {
  name: '',
  bio: '',
  imageUrl: '',
};

function getSampleProfile(): ProfileFormValues {
  const imageUrl =
    typeof window !== 'undefined' && window.location.origin.startsWith('https://')
      ? `${window.location.origin}/src/assets/images/portrait_editorial_architect_1796622118914.jpg`
      : 'https://example.com/portrait_editorial_architect.jpg';

  return {
    name: 'Clara Vance',
    bio: 'Principal spatial architect exploring timber joinery, daylight geometry, and quiet civic interiors.',
    imageUrl,
  };
}

export default function App() {
  const [values, setValues] = useState<ProfileFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ProfileValidationErrors>({});
  const [errorSummary, setErrorSummary] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeProfile, setActiveProfile] = useState<ProfileData | null>(null);
  const [history, setHistory] = useState<ProfileData[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleFieldChange = (field: keyof ProfileFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (errorSummary) {
      setErrorSummary(null);
    }
  };

  const handleApplyPreset = (preset: ProfileFormValues) => {
    setValues(preset);
    setErrors({});
    setErrorSummary(null);
    setStatusMessage(null);
  };

  const handleReset = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setErrorSummary(null);
    setStatusMessage(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrors({});
    setErrorSummary(null);
    setStatusMessage(null);

    try {
      const response = await fetch('/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: values.name,
          bio: values.bio,
          imageUrl: values.imageUrl,
        }),
      });

      const payload = (await response.json()) as
        | ProfileApiSuccessResponse
        | ProfileApiErrorResponse;

      if (!response.ok || !payload.success) {
        const errPayload = payload as ProfileApiErrorResponse;
        setErrors(errPayload.errors ?? {});
        setErrorSummary(errPayload.message || 'Please check the highlighted fields.');
        return;
      }

      setActiveProfile(payload.profile);
      setHistory((prev) => [payload.profile, ...prev.filter((item) => item.id !== payload.profile.id)].slice(0, 6));
      setStatusMessage(`Profile card generated for ${payload.profile.name}.`);
    } catch {
      setErrorSummary('Unable to reach the server. Please verify the connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#09090B]">
      {/* 3-Zone Top Bar Contract */}
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-zinc-950 whitespace-nowrap shrink-0"
          >
            Profile Atelier
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium text-zinc-600 md:flex"
          >
            <a
              href="#generator"
              className="transition-colors hover:text-zinc-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Generator
            </a>
            <a
              href="#preview"
              className="transition-colors hover:text-zinc-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Card Preview
            </a>
            <a
              href="#validation-rules"
              className="transition-colors hover:text-zinc-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Validation Rules
            </a>
            <a
              href="#recent-cards"
              className="transition-colors hover:text-zinc-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Recent Cards
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleApplyPreset(getSampleProfile())}
              className="min-h-[40px] rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
            >
              Load Sample
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Hero Intro */}
        <section className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-950 [text-wrap:balance] sm:text-4xl">
            User Profile Card Generator
          </h1>
          <p className="mt-3 text-base leading-relaxed text-zinc-600">
            Enter a name, short bio, and <code className="font-mono text-sm text-zinc-800">https://</code>{' '}
            portrait URL. Requests are validated on the Express backend with Joi and rendered safely
            as plain text.
          </p>
        </section>

        {/* Main 2-Column Interactive Workspace */}
        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <ProfileForm
              values={values}
              errors={errors}
              errorSummary={errorSummary}
              isSubmitting={isSubmitting}
              onChange={handleFieldChange}
              onSubmit={handleSubmit}
              onApplyPreset={handleApplyPreset}
              onReset={handleReset}
            />
          </div>

          <section id="preview" aria-labelledby="preview-heading" className="lg:col-span-7">
            <div className="mb-3 flex items-center justify-between gap-4">
              <h2 id="preview-heading" className="text-sm font-medium text-zinc-600">
                Formatted Card Output
              </h2>
              {statusMessage && (
                <div
                  role="status"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{statusMessage}</span>
                </div>
              )}
            </div>

            {activeProfile ? (
              <ProfileCard
                profile={activeProfile}
                isNew={history[0]?.id === activeProfile.id}
              />
            ) : (
              <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white/70 p-8 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-500">
                  <UserSquare2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-zinc-900">
                  No Profile Card Generated Yet
                </h3>
                <p className="mt-1.5 max-w-md text-sm leading-relaxed text-zinc-600">
                  Fill out the form or choose a quick-fill preset, then select{' '}
                  <span className="font-medium text-zinc-900">Generate Profile Card</span> to
                  validate on the server and render the formatted card.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Server Validation Guarantees */}
        <section
          id="validation-rules"
          aria-labelledby="validation-rules-heading"
          className="mt-14 border-t border-zinc-200 pt-10"
        >
          <h2
            id="validation-rules-heading"
            className="font-display text-xl font-semibold tracking-tight text-zinc-950"
          >
            Server Validation &amp; Text Safety
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900">
                01. Required Fields &amp; Bio Cap
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                Express validates every request body with Joi: name, bio, and image URL are
                required after trimming, and bios are capped at 240 characters.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-900">
                02. Strict HTTPS Image URLs
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                Image URLs must start with <code className="font-mono text-xs">https://</code>,
                parse to a valid domain, and exclude embedded credentials or unsafe schemes.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-900">
                03. Literal Text Rendering
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                Submitted text is bound directly as text nodes rather than HTML, so strings like{' '}
                <code className="font-mono text-xs">&lt;b&gt;hi&lt;/b&gt;</code> appear verbatim
                without script execution.
              </p>
            </div>
          </div>
        </section>

        {/* Session Cards History */}
        <section
          id="recent-cards"
          aria-labelledby="recent-cards-heading"
          className="mt-14 border-t border-zinc-200 pt-10"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2
              id="recent-cards-heading"
              className="font-display text-xl font-semibold tracking-tight text-zinc-950"
            >
              Session Cards
            </h2>
            <span className="font-mono text-xs tabular-nums text-zinc-500">
              {history.length} {history.length === 1 ? 'card' : 'cards'}
            </span>
          </div>

          {history.length === 0 ? (
            <p className="mt-4 text-sm text-zinc-500">
              Cards you generate during this session will appear here for quick switching.
            </p>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {history.map((item) => {
                const isSelected = activeProfile?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveProfile(item);
                      setStatusMessage(`Viewing card for ${item.name}.`);
                    }}
                    className={`flex items-start gap-4 rounded-2xl border p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      isSelected
                        ? 'border-blue-600 bg-white shadow-sm'
                        : 'border-zinc-200 bg-white hover:border-zinc-300'
                    }`}
                  >
                    <ProfilePortrait
                      name={item.name}
                      imageUrl={item.imageUrl}
                      sizeClassName="h-14 w-14"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-base font-semibold text-zinc-950">
                        {item.name}
                      </p>
                      <p className="mt-1 line-clamp-2 break-words text-xs leading-relaxed text-zinc-600">
                        {item.bio}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
