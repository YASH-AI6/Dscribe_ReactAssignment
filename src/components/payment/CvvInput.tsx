import Field, { inputClassName } from '../ui/Field';

interface CvvInputProps {
  id: string;
  value: string;
  maxLength: number;
  error?: string | undefined;
  disabled?: boolean;
  onChange: (raw: string) => void;
  onFocus: () => void;
  onBlur: () => void;
}

export default function CvvInput({ id, value, maxLength, error, disabled, onChange, onFocus, onBlur }: CvvInputProps) {
  return (
    <Field id={id} label="CVV" error={error}>
      {(control) => (
        <input
          {...control}
          // Masked like a password so the code never shows on screen.
          type="password"
          inputMode="numeric"
          autoComplete="cc-csc"
          placeholder={'•'.repeat(maxLength)}
          maxLength={maxLength}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onFocus={onFocus}
          onBlur={onBlur}
          className={`${inputClassName} font-mono text-[15px] tracking-widest`}
        />
      )}
    </Field>
  );
}
