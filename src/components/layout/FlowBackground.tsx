/**
 * Original hero artwork: soft colour blooms with layered "flow" waves on top.
 * Colours come from the theme tokens, so it adapts to light and dark mode.
 */
export default function FlowBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Colour blooms */}
      <div className="absolute -top-40 -left-32 size-[520px] rounded-full bg-accent/20 blur-3xl" />
      <div className="absolute -top-24 right-[-10%] size-[460px] rounded-full bg-[#06B6D4]/15 blur-3xl dark:bg-[#22D3EE]/10" />
      <div className="absolute top-1/2 left-1/3 size-[380px] rounded-full bg-[#A855F7]/10 blur-3xl" />

      {/* Fine dotted grid that fades out towards the bottom */}
      <div
        className="absolute inset-0 opacity-[0.35] dark:opacity-20"
        style={{
          backgroundImage: 'radial-gradient(var(--color-border) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
          maskImage: 'linear-gradient(to bottom, black 30%, transparent 85%)',
        }}
      />

      {/* Flow waves */}
      <svg viewBox="0 0 1440 520" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[70%] w-full">
        <defs>
          <linearGradient id="flow-a" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--color-accent)" stopOpacity="0" />
            <stop offset="0.5" stopColor="var(--color-accent)" stopOpacity="0.35" />
            <stop offset="1" stopColor="#06B6D4" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="flow-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--color-accent)" stopOpacity="0.08" />
            <stop offset="1" stopColor="var(--color-bg)" stopOpacity="1" />
          </linearGradient>
        </defs>
        <path
          d="M0 300 C 240 200, 420 380, 720 290 S 1200 170, 1440 260 V520 H0Z"
          fill="url(#flow-fill)"
        />
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            d={`M-20 ${250 + i * 26} C 260 ${150 + i * 30}, 460 ${400 - i * 18}, 740 ${290 + i * 14} S 1220 ${160 + i * 22}, 1460 ${240 + i * 24}`}
            fill="none"
            stroke="url(#flow-a)"
            strokeWidth={i === 2 ? 2 : 1.2}
            strokeOpacity={1 - i * 0.15}
          />
        ))}
      </svg>
    </div>
  );
}
