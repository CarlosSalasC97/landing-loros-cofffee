const BULB_COLORS = ["#d62718", "#ffcf3f", "#2fb84b", "#f97d03", "#3fa9f5"];
const SWAG_COUNT = 32;
const TWINKLE_STEP_SECONDS = 0.35;

function GarlandSwag({ color, delay }: { color: string; delay: number }) {
  return (
    <svg viewBox="0 0 80 32" width={80} height={32} className="shrink-0 overflow-visible">
      <path d="M0 3 Q40 23 80 3" fill="none" stroke="#0c4b0f" strokeWidth={6} strokeLinecap="round" />
      <path
        d="M0 3 Q40 23 80 3"
        fill="none"
        stroke="#2f8a22"
        strokeWidth={3}
        strokeDasharray="2 3"
        strokeLinecap="round"
      />
      <circle cx={0} cy={3} r={3} fill="#d62718" />
      <circle cx={3.5} cy={5} r={2.2} fill="#d62718" />
      <rect x={37.5} y={12} width={5} height={4} rx={1} fill="#c9a54a" />
      <ellipse
        cx={40}
        cy={22}
        rx={4.5}
        ry={6.5}
        fill={color}
        style={{ color, animationDelay: `${delay}s` }}
        className="drop-shadow-[0_0_6px_currentColor] motion-safe:animate-twinkle"
      />
    </svg>
  );
}

export function ChristmasGarland() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-full -mt-1 flex overflow-hidden pb-2">
      {Array.from({ length: SWAG_COUNT }, (_, index) => (
        <GarlandSwag
          key={index}
          color={BULB_COLORS[index % BULB_COLORS.length]}
          delay={(index % BULB_COLORS.length) * TWINKLE_STEP_SECONDS}
        />
      ))}
    </div>
  );
}