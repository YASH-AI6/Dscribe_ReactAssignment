import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { useTypedValue } from '../../hooks/useTypedValue';
import type { CardType } from '../../types/payment';
import { setCardPose } from '../../utils/card3d';
import { digitsOnly, previewGroups } from '../../utils/formatters';
import CardBack from '../card/CardBack';
import CardFront from '../card/CardFront';
import CardShell from '../card/CardShell';

interface CardPreviewProps {
  cardType: CardType;
  cardNumber: string;
  cardholderName: string;
  expiry: string;
  cvvLength: number;
  flipped: boolean;
}

// Resting pose: a slight turn so the card's edge (its thickness) is visible.
const REST_X = 4;
const REST_Y = -8;
// How far the card leans towards the pointer.
const TILT_X = 12;
const TILT_Y = 18;
const FLIP_DEG = 180;

/**
 * Purely visual mirror of the form, hidden from screen readers because the fields
 * already announce the same information. Leans towards the mouse and flips for the CVV.
 */
export default function CardPreview({
  cardType,
  cardNumber,
  cardholderName,
  expiry,
  cvvLength,
  flipped,
}: CardPreviewProps) {
  const reducedMotion = usePrefersReducedMotion();
  const shellRef = useRef<HTMLDivElement>(null);
  const tilt = useRef({ x: 0, y: 0 });
  const typedDigits = useTypedValue(digitsOnly(cardNumber), !reducedMotion);

  const pose = useCallback(() => {
    setCardPose(shellRef.current, REST_X + tilt.current.x, REST_Y + tilt.current.y + (flipped ? FLIP_DEG : 0));
  }, [flipped]);

  useEffect(pose, [pose]);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    tilt.current = { x: -y * TILT_X, y: x * TILT_Y };
    pose();
  };

  const handlePointerLeave = () => {
    tilt.current = { x: 0, y: 0 };
    pose();
  };

  return (
    <div
      aria-hidden="true"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="mx-auto w-full max-w-[380px] py-2 perspective-[1200px]"
    >
      <CardShell
        cardType={cardType}
        shellRef={shellRef}
        className="transition-transform duration-300 ease-out"
        front={
          <CardFront
            cardType={cardType}
            groups={previewGroups(typedDigits)}
            cardholderName={cardholderName}
            expiry={expiry}
          />
        }
        back={<CardBack cvvLength={cvvLength} />}
      />
    </div>
  );
}
