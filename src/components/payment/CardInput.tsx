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
            className={`${inputClassName} font-mono tracking-wide sm:pr-28`}
          />
          {/* Inside the input on wider screens; on phones it sits on the label row so the number has room. */}
          <div className="pointer-events-none absolute -top-[31px] right-0 flex items-center sm:inset-y-0 sm:top-0 sm:right-3">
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
