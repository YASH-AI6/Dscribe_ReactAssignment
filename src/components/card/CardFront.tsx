import { useId } from 'react';
import type { CardType } from '../../types/payment';
import type { PreviewGroup } from '../../utils/formatters';
import CardBadge from '../payment/CardBadge';

interface CardFrontProps {
  cardType: CardType;
  groups: PreviewGroup[];
  cardholderName: string;
  expiry: string;
}

/** The Dflow wave motif, drawn by us. */
function FlowWaves() {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 250" preserveAspectRatio="none" className="absolute inset-0 size-full">
      <path d="M0 170 C 90 120, 170 220, 260 160 S 380 110, 400 140 V250 H0Z" fill="white" fillOpacity="0.07" />
      <path d="M0 200 C 110 160, 190 250, 290 195 S 380 170, 400 185 V250 H0Z" fill="white" fillOpacity="0.06" />
      <path d="M-10 90 C 80 40, 160 140, 250 80 S 370 30, 410 60" fill="none" stroke="white" strokeOpacity="0.14" strokeWidth="1.5" />
    </svg>
  );
}

function Chip() {
  // More than one card is on the page, so each chip needs its own gradient id.
  const gradientId = useId();
  return (
    <svg aria-hidden="true" viewBox="0 0 44 34" className="h-8 w-11">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#B8941F" />
          <stop offset="0.42" stopColor="#F5E6A8" />
          <stop offset="1" stopColor="#D4AF37" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="43" height="33" rx="6" fill={`url(#${gradientId})`} stroke="rgba(0,0,0,.2)" />
      <path d="M0 12h14M0 22h14M30 12h14M30 22h14M14 0v34M30 0v34M14 17h16" stroke="rgba(0,0,0,.25)" strokeWidth="1" fill="none" />
    </svg>
  );
}

function Contactless() {
  return (
    <svg aria-hidden="true" viewBox="0 0 14 20" fill="none" className="h-5 w-4 opacity-60">
      <path d="M3 4a8 8 0 010 12M7 2a12 12 0 010 16M11 .5a16 16 0 010 19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export default function CardFront({ cardType, groups, cardholderName, expiry }: CardFrontProps) {
  return (
    <div className="flex h-full flex-col justify-between p-5 sm:p-6">
      <FlowWaves />
      <div className="relative flex items-start justify-between">
        <span className="font-display text-lg font-bold tracking-tight">dflow</span>
        <CardBadge cardType={cardType} variant="onCard" />
      </div>

      <div className="relative space-y-4">
        <div className="flex items-center gap-3">
          <Chip />
          <Contactless />
        </div>
        <p className="flex gap-[0.55em] font-mono text-[18px] font-medium tracking-[0.08em] whitespace-nowrap tabular-nums [text-shadow:0_1px_0_rgba(0,0,0,.25)] sm:text-[21px]">
          {groups.map((group, index) => (
            // Groups still being typed stay dim, so the eye follows the cursor.
            <span key={index} className={`transition-opacity duration-200 ${group.complete ? '' : 'opacity-45'}`}>
              {group.text}
            </span>
          ))}
        </p>
        <div className="flex items-end justify-between gap-4 text-xs">
          <div className="min-w-0">
            <p className="text-[10px] tracking-widest text-white/60 uppercase">Card holder</p>
            <p className="truncate text-sm font-medium tracking-wide uppercase">{cardholderName.trim() || 'Your name'}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[10px] tracking-widest text-white/60 uppercase">Expires</p>
            <p className="font-mono text-sm font-medium">{expiry || 'MM/YY'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
