import type { CardType } from '../../types/payment';
import { formatPreviewNumber } from '../../utils/formatters';
import CardBadge from './CardBadge';

interface CardPreviewProps {
  cardType: CardType;
  cardNumber: string;
  cardholderName: string;
  expiry: string;
  cvvLength: number;
  flipped: boolean;
}

// Each brand gets its own original gradient so the preview reacts as you type.
const CARD_GRADIENT: Record<CardType, string> = {
  unknown: 'from-[#312E81] via-[#4338CA] to-[#6366F1]',
  visa: 'from-[#1E1B4B] via-[#1E3A8A] to-[#2563EB]',
  mastercard: 'from-[#1C1917] via-[#44403C] to-[#C2410C]',
  amex: 'from-[#083344] via-[#155E75] to-[#0D9488]',
};

/** The Dflow wave motif, drawn by us. */
function FlowWaves() {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 250" preserveAspectRatio="none" className="absolute inset-0 size-full">
      <path d="M0 170 C 90 120, 170 220, 260 160 S 380 110, 400 140 V250 H0Z" fill="white" fillOpacity="0.07" />
      <path d="M0 200 C 110 160, 190 250, 290 195 S 380 170, 400 185 V250 H0Z" fill="white" fillOpacity="0.06" />
      <path d="M-10 90 C 80 40, 160 140, 250 80 S 370 30, 410 60" fill="none" stroke="white" strokeOpacity="0.12" strokeWidth="1.5" />
    </svg>
  );
}

function Chip() {
  return (
    <svg aria-hidden="true" viewBox="0 0 44 34" className="h-8 w-11">
      <rect x="0.5" y="0.5" width="43" height="33" rx="6" fill="#E8D7A9" stroke="#C9B37A" />
      <path d="M0 12h14M0 22h14M30 12h14M30 22h14M14 0v34M30 0v34M14 17h16" stroke="#B89B57" strokeWidth="1.2" fill="none" />
    </svg>
  );
}

const FACE = 'absolute inset-0 overflow-hidden rounded-card bg-linear-to-br p-5 text-white shadow-xl shadow-black/20 backface-hidden sm:p-6';

/**
 * Purely visual mirror of the form. Hidden from screen readers because
 * the form fields already announce the same information.
 */
export default function CardPreview({
  cardType,
  cardNumber,
  cardholderName,
  expiry,
  cvvLength,
  flipped,
}: CardPreviewProps) {
  const gradient = CARD_GRADIENT[cardType];

  return (
    <div aria-hidden="true" className="mx-auto w-full max-w-[380px] perspective-distant">
      <div
        className={`relative aspect-[1.586] w-full transition-transform duration-300 ease-out transform-3d ${
          flipped ? 'rotate-y-180' : ''
        }`}
      >
        {/* Front */}
        <div className={`${FACE} ${gradient} flex flex-col justify-between transition-colors duration-300`}>
          <FlowWaves />
          <div className="relative flex items-start justify-between">
            <span className="font-display text-lg font-bold tracking-tight">dflow</span>
            <CardBadge cardType={cardType} className="border-white/20 bg-white/90 text-[#111827]" />
          </div>
          <div className="relative space-y-4">
            <Chip />
            <p className="font-mono text-[19px] font-medium tracking-[0.12em] whitespace-nowrap sm:text-[22px]">
              {formatPreviewNumber(cardNumber)}
            </p>
            <div className="flex items-end justify-between gap-4 text-xs">
              <div className="min-w-0">
                <p className="text-[10px] tracking-widest text-white/60 uppercase">Card holder</p>
                <p className="truncate text-sm font-medium tracking-wide uppercase">
                  {cardholderName.trim() || 'Your name'}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[10px] tracking-widest text-white/60 uppercase">Expires</p>
                <p className="font-mono text-sm font-medium">{expiry || 'MM/YY'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Back */}
        <div className={`${FACE} ${gradient} rotate-y-180 px-0 sm:px-0`}>
          <FlowWaves />
          <div className="relative mt-4 h-11 w-full bg-black/70" />
          <div className="relative mx-5 mt-6 flex items-center justify-end gap-3 sm:mx-6">
            <div className="h-9 flex-1 rounded bg-white/80" />
            <div className="flex h-9 min-w-16 items-center justify-center rounded bg-white px-3 font-mono text-base tracking-widest text-[#111827]">
              {'•'.repeat(cvvLength)}
            </div>
          </div>
          <p className="relative mx-5 mt-2 text-right text-[10px] tracking-widest text-white/70 uppercase sm:mx-6">
            Security code
          </p>
        </div>
      </div>
    </div>
  );
}
