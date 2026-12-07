import { AlertCircle, Loader2, RotateCcw } from 'lucide-react';
import type { FormEvent } from 'react';
import type { ProfileFormValues, ProfileValidationErrors } from '../types/profile';
import { PROFILE_LIMITS } from '../types/profile';

interface ProfileFormProps {
  values: ProfileFormValues;
  errors: ProfileValidationErrors;
  errorSummary: string | null;
  isSubmitting: boolean;
  onChange: (field: keyof ProfileFormValues, value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onApplyPreset: (preset: ProfileFormValues) => void;
  onReset: () => void;
}

function buildPresetUrl(assetPath: string): string {
  if (typeof window !== 'undefined' && window.location.origin.startsWith('https://')) {
    return `${window.location.origin}${assetPath}`;
  }
  return `https://example.com${assetPath}`;
}

export function ProfileForm({
  values,
  errors,
  errorSummary,
  isSubmitting,
  onChange,
  onSubmit,
  onApplyPreset,
  onReset,
}: ProfileFormProps) {
  const bioCount = values.bio.trim().length;
  const bioOverLimit = bioCount > PROFILE_LIMITS.maxBioLength;

  const applyArchitectPreset = () => {
    onApplyPreset({
      name: 'Clara Vance',
      bio: 'Principal spatial architect exploring timber joinery, daylight geometry, and quiet civic interiors.',
      imageUrl: buildPresetUrl('/src/assets/images/portrait_editorial_architect_1796622118914.jpg'),
    });
  };

  const applyMarkupTestPreset = () => {
    onApplyPreset({
      name: 'Noah Sato',
      bio: '<b>hi</b> — Testing literal text output so <i>HTML tags</i> and <script> stay plain text.',
      imageUrl: buildPresetUrl('/src/assets/images/portrait_studio_engineer_1796622121177.jpg'),
    });
  };

  return (
    <section
      id="generator"
      aria-labelledby="profile-form-heading"
      className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="profile-form-heading"
            className="text-xl font-semibold tracking-tight text-zinc-950"
          >
            Profile Details
          </h2>
          <p className="mt-1 text-sm text-zinc-600">
            Sent as JSON to <code className="font-mono text-xs text-zinc-800">POST /profile</code>{' '}
            for Joi validation.
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Clear</span>
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-b border-zinc-100 pb-5">
        <span className="text-xs font-medium text-zinc-500">Quick fill:</span>
        <button
          type="button"
          onClick={applyArchitectPreset}
          className="min-h-[36px] rounded-md bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
        >
          Clara Vance
        </button>
        <button
          type="button"
          onClick={applyMarkupTestPreset}
          className="min-h-[36px] rounded-md bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
        >
          Safe Escaping (&lt;b&gt;hi&lt;/b&gt;)
        </button>
      </div>

      {errorSummary && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <div>
            <p className="font-medium">Validation Error</p>
            <p className="mt-0.5 text-xs text-red-700">{errorSummary}</p>
          </div>
        </div>
      )}

      <form noValidate onSubmit={onSubmit} className="mt-6 space-y-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="profile-name" className="block text-sm font-medium text-zinc-900">
              Name
            </label>
            <span className="font-mono text-xs tabular-nums text-zinc-500">
              {values.name.trim().length} / {PROFILE_LIMITS.maxNameLength}
            </span>
          </div>
          <input
            id="profile-name"
            name="name"
            type="text"
            value={values.name}
            onChange={(e) => onChange('name', e.target.value)}
            placeholder="e.g. Clara Vance"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'profile-name-error' : undefined}
            className={`mt-1.5 block min-h-[44px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 transition-colors focus:outline-none focus:ring-2 ${
              errors.name
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                : 'border-zinc-300 focus:border-blue-600 focus:ring-blue-600/15'
            }`}
          />
          {errors.name && (
            <p
              id="profile-name-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.name}</span>
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="profile-bio" className="block text-sm font-medium text-zinc-900">
              Bio
            </label>
            <span
              className={`font-mono text-xs tabular-nums ${
                bioOverLimit ? 'font-medium text-red-600' : 'text-zinc-500'
              }`}
            >
              {bioCount} / {PROFILE_LIMITS.maxBioLength}
            </span>
          </div>
          <textarea
            id="profile-bio"
            name="bio"
            rows={4}
            value={values.bio}
            onChange={(e) => onChange('bio', e.target.value)}
            placeholder="Write a concise bio (up to 240 characters). HTML tags like <b>hi</b> display literally."
            aria-invalid={Boolean(errors.bio)}
            aria-describedby={errors.bio ? 'profile-bio-error' : 'profile-bio-help'}
            className={`mt-1.5 block w-full resize-y rounded-xl border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-zinc-950 placeholder:text-zinc-400 transition-colors focus:outline-none focus:ring-2 ${
              errors.bio
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                : 'border-zinc-300 focus:border-blue-600 focus:ring-blue-600/15'
            }`}
          />
          {errors.bio ? (
            <p
              id="profile-bio-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.bio}</span>
            </p>
          ) : (
            <p id="profile-bio-help" className="mt-1.5 text-xs text-zinc-500">
              Rendered strictly as text — tags such as{' '}
              <code className="font-mono text-zinc-700">&lt;b&gt;hi&lt;/b&gt;</code> are never
              executed as HTML.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="profile-image-url" className="block text-sm font-medium text-zinc-900">
            Image URL
          </label>
          <input
            id="profile-image-url"
            name="imageUrl"
            type="text"
            inputMode="url"
            value={values.imageUrl}
            onChange={(e) => onChange('imageUrl', e.target.value)}
            placeholder="https://example.com/portrait.jpg"
            aria-invalid={Boolean(errors.imageUrl)}
            aria-describedby={errors.imageUrl ? 'profile-image-error' : 'profile-image-help'}
            className={`mt-1.5 block min-h-[44px] w-full rounded-xl border bg-white px-3.5 py-2.5 font-mono text-xs text-zinc-950 placeholder:font-sans placeholder:text-sm placeholder:text-zinc-400 transition-colors focus:outline-none focus:ring-2 ${
              errors.imageUrl
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                : 'border-zinc-300 focus:border-blue-600 focus:ring-blue-600/15'
            }`}
          />
          {errors.imageUrl ? (
            <p
              id="profile-image-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.imageUrl}</span>
            </p>
          ) : (
            <p id="profile-image-help" className="mt-1.5 text-xs text-zinc-500">
              Must be a valid URL starting with{' '}
              <code className="font-mono text-zinc-700">https://</code>.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Validating &amp; Generating...</span>
            </>
          ) : (
            <span>Generate Profile Card</span>
          )}
        </button>
      </form>
    </section>
  );
}
