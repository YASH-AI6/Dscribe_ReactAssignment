import { useInView } from '../../hooks/useInView';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { FAILURE_CHANCE, GATEWAY_DELAY_MS, SUCCESS_CHANCE } from '../../services/mockGateway';
import { PAYMENT_TIMEOUT_MS } from '../../services/paymentApi';
import { MAX_ATTEMPTS } from '../../store/paymentSlice';
import { SLOW_NOTICE_DELAY_MS } from '../../utils/constants';
import Reveal from '../ui/Reveal';
import OutcomeCard from './OutcomeCard';

const seconds = (ms: number) => ms / 1000;
const toPercent = (chance: number) => Math.round(chance * 100);

// Built from the real gateway and lifecycle constants, so this explainer can never drift from the code.
const STEPS = [
  { title: 'Validate', text: 'Each field checks itself as you type. Pay unlocks only when everything is right.' },
  { title: 'Send', text: 'A transaction ID is created once and reused by every retry, so nothing is charged twice.' },
  {
    title: 'Wait',
    text: `The bank gets ${seconds(PAYMENT_TIMEOUT_MS)} seconds. After ${seconds(SLOW_NOTICE_DELAY_MS)}, we tell you it's running slow.`,
  },
  { title: 'Settle', text: `Success, failure or timeout, each with its own screen and up to ${MAX_ATTEMPTS} attempts.` },
];

const OUTCOMES = [
  {
    tone: 'success' as const,
    title: 'Success',
    percent: toPercent(SUCCESS_CHANCE),
    description: `Approved in about ${seconds(GATEWAY_DELAY_MS)} s. A checkmark draws itself in.`,
  },
  {
    tone: 'error' as const,
    title: 'Declined',
    percent: toPercent(FAILURE_CHANCE),
    description: 'The bank says no, with a reason such as "Insufficient funds". You can retry.',
  },
  {
    tone: 'warning' as const,
    title: 'Timeout',
    percent: toPercent(1 - SUCCESS_CHANCE - FAILURE_CHANCE),
    description: `No reply within ${seconds(PAYMENT_TIMEOUT_MS)} s, so we abort. Nothing was confirmed, and we say so.`,
  },
];

/** Scroll story: the journey of one payment, then the odds of each ending. */
export default function HowItWorks() {
  const reducedMotion = usePrefersReducedMotion();
  const steps = useInView<HTMLDivElement>(0.3);
  const outcomes = useInView<HTMLDivElement>(0.3);

  return (
    <section id="how-it-works" aria-labelledby="how-title" className="mx-auto mb-24 max-w-content scroll-mt-6 px-4 md:px-8">
      <Reveal>
        <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-accent uppercase">How it works</p>
        <h2 id="how-title" className="max-w-[22ch] font-display text-2xl font-semibold tracking-tight md:text-[32px] md:leading-tight">
          One payment, three possible endings.
        </h2>
        <p className="mt-3 max-w-[62ch] text-muted">
          The mock gateway behaves like a real bank: usually quick, sometimes declining, occasionally too slow.
          Every ending is handled, and none of them leaves you guessing.
        </p>
      </Reveal>

      {/* The journey: a stroke draws through the four steps as they scroll in. */}
      <div ref={steps.ref} className="relative mt-12">
        <div
          aria-hidden="true"
          className={`absolute top-5 left-5 hidden h-0.5 w-[calc(100%-2.5rem)] origin-left bg-linear-to-r from-flow-1 via-flow-2 to-flow-3 transition-transform duration-700 ease-out md:block ${
            steps.inView ? 'scale-x-100' : 'scale-x-0'
          }`}
        />
        <div
          aria-hidden="true"
          className={`absolute top-5 bottom-5 left-5 w-0.5 origin-top bg-linear-to-b from-flow-1 via-flow-2 to-flow-3 transition-transform duration-700 ease-out md:hidden ${
            steps.inView ? 'scale-y-100' : 'scale-y-0'
          }`}
        />
        <ol className="relative grid gap-8 md:grid-cols-4 md:gap-6">
        {STEPS.map((step, index) => (
          <li key={step.title} className="relative flex gap-4 md:block">
            <Reveal delayMs={index * 90}>
              <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full border border-line bg-surface font-mono text-sm font-semibold text-accent shadow-sm">
                {index + 1}
              </span>
            </Reveal>
            <Reveal delayMs={index * 90} className="md:mt-4">
              <h3 className="font-display text-base font-semibold">{step.title}</h3>
              <p className="mt-1 text-sm text-muted">{step.text}</p>
            </Reveal>
          </li>
        ))}
        </ol>
      </div>

      <div ref={outcomes.ref} className="mt-14 grid gap-4 md:grid-cols-3">
        {OUTCOMES.map((outcome, index) => (
          <Reveal key={outcome.title} delayMs={index * 90}>
            <OutcomeCard {...outcome} active={outcomes.inView} reducedMotion={reducedMotion} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
