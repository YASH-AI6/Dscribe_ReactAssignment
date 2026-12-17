import type { ReactNode } from 'react';

/** Accessibility props every control inside a Field must spread onto itself. */
export interface FieldControlProps {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid': boolean;
}

interface FieldProps {
  id: string;
  label: string;
  error?: string | undefined;
  hint?: string;
  className?: string;
  children: (control: FieldControlProps) => ReactNode;
}

/** Shared look for text inputs, so every field feels the same. */
export const inputClassName = [
  'block w-full min-h-control rounded-control border bg-surface px-3.5 text-base text-ink',
  'placeholder:text-muted/85 transition-[border-color,box-shadow] duration-200',
  'border-line hover:border-muted/50',
  'focus:outline-none focus-visible:outline-none focus:border-accent focus:ring-4 focus:ring-accent/15',
  'aria-[invalid=true]:border-error aria-[invalid=true]:focus:ring-error/15',
  'disabled:cursor-not-allowed disabled:opacity-60',
].join(' ');

/**
 * Label + control + hint/error. The render prop hands the control the ids it needs,
 * so the error is always announced with the input via aria-describedby.
 */
export default function Field({ id, label, error, hint, className = '', children }: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': Boolean(error) })}
      {hint && !error && (
        <p id={hintId} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-error">
          <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-0.5 size-4 shrink-0" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm0-12a1 1 0 0 1 1 1v3.5a1 1 0 1 1-2 0V7a1 1 0 0 1 1-1Zm0 8.5a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2Z"
              clipRule="evenodd"
            />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
