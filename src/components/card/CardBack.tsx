interface CardBackProps {
  cvvLength: number;
}

/** Magnetic stripe, signature strip and the masked CVV box. The real CVV is never drawn. */
export default function CardBack({ cvvLength }: CardBackProps) {
  return (
    <div className="relative h-full">
      <div className="absolute inset-x-0 top-[12%] h-[19%] bg-[#0a0a0f]" />
      <div className="absolute inset-x-5 top-[42%] flex items-center gap-3 sm:inset-x-6">
        <div className="h-9 flex-1 rounded bg-[repeating-linear-gradient(135deg,#fff,#fff_6px,#eceff5_6px,#eceff5_12px)]" />
        <div className="flex h-9 min-w-16 items-center justify-center rounded bg-white px-3 font-mono text-base tracking-widest text-[#111827]">
          {'•'.repeat(cvvLength)}
        </div>
      </div>
      <p className="absolute inset-x-5 top-[62%] text-right text-[10px] tracking-widest text-white/70 uppercase sm:inset-x-6">
        Security code
      </p>
      <p className="absolute inset-x-5 bottom-4 text-[10px] leading-relaxed text-white/60 sm:inset-x-6">
        Demo card. Dflow never stores the full number, CVV or expiry.
      </p>
    </div>
  );
}
