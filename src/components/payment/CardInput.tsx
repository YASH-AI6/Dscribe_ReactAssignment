import type { CardType } from '../../types/payment';
import { getCardRule } from '../../utils/cardType';
import Field, { inputClassName } from '../ui/Field';
import CardBadge from './CardBadge';

interface CardInputProps {
  id: string;
  value: string;
  cardType: CardType;
  error?: string | undefined;
  disabled?: boolean;
  onChange: (raw: string) => void;
  onBlur: () => void;
}

export default function CardInput({ id, value, cardType, error, disabled, onChange, onBlur }: CardInputProps) {
  return (
    <Field id={id} label="Card number" error={error}>
      {(control) => (
        <div className="relative">
          <input
            {...control}
            type="text"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="1234 5678 9012 3456"
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            className={`${inputClassName} pr-28 font-mono text-[15px] tracking-wide`}
          />
          <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
            <CardBadge cardType={cardType} />
          </div>
          {/* Screen readers hear the detected brand without it stealing focus. */}
          <span className="sr-only" aria-live="polite">
            {cardType === 'unknown' ? '' : `${getCardRule(cardType).label} detected`}
          </span>
        </div>
      )}
    </Field>
  );
}
