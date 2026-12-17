import { useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { useScrollLinked } from '../../hooks/useScrollLinked';
import { setCardPose } from '../../utils/card3d';
import { previewGroups } from '../../utils/formatters';
import CardBack from '../payment/CardBack';
import CardFront from '../payment/CardFront';
import CardShell from '../payment/CardShell';

/** One full turn of the card while the hero scrolls away. */
const HERO_SPIN_DEG = 360;
/** The turn completes after scrolling this fraction of the viewport height. */
const SPIN_DISTANCE_VH = 0.92;
const REST_X = 8;
const REST_Y = -14;

const DEMO_GROUPS = previewGroups('4242424242424242');

/** Decorative hero card that spins with scroll. Static when the user prefers reduced motion. */
export default function HeroCard() {
  const shellRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useScrollLinked((scrollY) => {
    const progress = reducedMotion ? 0 : Math.min(1, scrollY / (window.innerHeight * SPIN_DISTANCE_VH));
    setCardPose(shellRef.current, REST_X, REST_Y + progress * HERO_SPIN_DEG);
  });

  return (
    <div aria-hidden="true" className="relative grid place-items-center py-6">
      <div className="w-[min(360px,80vw)] perspective-[1500px]">
        <CardShell
          cardType="visa"
          shellRef={shellRef}
          front={<CardFront cardType="visa" groups={DEMO_GROUPS} cardholderName="Dflow Demo" expiry="08/29" />}
          back={<CardBack cvvLength={3} />}
        />
      </div>
      {/* Soft coloured glow under the card */}
      <div className="pointer-events-none absolute bottom-2 left-[14%] h-8 w-[72%] rounded-[50%] bg-flow-1/60 blur-2xl" />
      {!reducedMotion && <p className="absolute -bottom-3 text-xs text-muted">Scroll — one full turn</p>}
    </div>
  );
}
