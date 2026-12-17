import type { ReactNode, Ref } from 'react';
import type { CardType } from '../../types/payment';

interface CardShellProps {
  cardType: CardType;
  front: ReactNode;
  back: ReactNode;
  shellRef?: Ref<HTMLDivElement>;
  className?: string;
}

// Each brand gets its own original gradient, so the card reacts as you type.
const CARD_GRADIENT: Record<CardType, string> = {
  unknown: 'from-[#312E81] via-[#4338CA] to-[#6366F1]',
  visa: 'from-[#1E1B4B] via-[#1E3A8A] to-[#2563EB]',
  mastercard: 'from-[#1C1917] via-[#44403C] to-[#C2410C]',
  amex: 'from-[#083344] via-[#155E75] to-[#0D9488]',
};

/*
 * Four thin planes turned 90° form the card's edges. Seen at an angle they give it
 * real thickness, which is what makes it read as an object rather than a flat div.
 * They're inset by the corner radius so they don't poke out of the rounded corners.
 */
const EDGES = [
  'inset-x-4 top-0 h-[3px] origin-top [transform:rotateX(90deg)]',
  'inset-x-4 bottom-0 h-[3px] origin-bottom [transform:rotateX(-90deg)]',
  'inset-y-4 left-0 w-[3px] origin-left [transform:rotateY(-90deg)]',
  'inset-y-4 right-0 w-[3px] origin-right [transform:rotateY(90deg)]',
];

const FACE =
  'absolute inset-0 overflow-hidden rounded-card bg-linear-to-br text-white shadow-[0_26px_38px_-18px_rgba(0,0,0,0.55)] backface-hidden transition-colors duration-300';

/** A pure-CSS 3D card: two faces plus edges. Callers rotate it through `shellRef`. */
export default function CardShell({ cardType, front, back, shellRef, className = '' }: CardShellProps) {
  const gradient = CARD_GRADIENT[cardType];

  return (
    <div ref={shellRef} className={`relative aspect-[1.586] w-full transform-3d ${className}`}>
      {EDGES.map((edge) => (
        <div key={edge} className={`absolute bg-linear-to-br from-flow-1 via-flow-2 to-flow-3 opacity-90 ${edge}`} />
      ))}

      <div className={`${FACE} ${gradient} [transform:translateZ(1.5px)]`}>
        {front}
        <div className="card-sheen pointer-events-none absolute inset-0" />
      </div>

      <div className={`${FACE} ${gradient} [transform:rotateY(180deg)_translateZ(1.5px)]`}>{back}</div>
    </div>
  );
}
