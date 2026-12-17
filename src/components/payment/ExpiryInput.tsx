import Field, { inputClassName } from '../ui/Field';

interface ExpiryInputProps {
  id: string;
  value: string;
  error?: string | undefined;
  disabled?: boolean;
  onChange: (raw: string) => void;
  onBlur: () => void;
}

export default function ExpiryInput({ id, value, error, disabled, onChange, onBlur }: ExpiryInputProps) {
  return (
    <Field id={id} label="Expiry (MM/YY)" error={error}>
      {(control) => (
        <input
          {...control}
          type="text"
          inputMode="numeric"
          autoComplete="cc-exp"
          placeholder="MM/YY"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className={`${inputClassName} font-mono text-[15px]`}
        />
      )}
    </Field>
  );
}
