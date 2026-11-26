import type { SectionTone } from "./Section";

interface WaveDividerProps {
  /** Color con el que empieza la sección siguiente; la ola se rellena con él. */
  nextTone: SectionTone;
}

const fillClasses: Record<SectionTone, string> = {
  cream: "text-cream",
  brown: "text-brown",
  green: "text-green",
  black: "text-black",
};

export function WaveDivider({ nextTone }: WaveDividerProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-x-0 -bottom-px h-[clamp(48px,7vw,96px)] w-full ${fillClasses[nextTone]}`}
    >
      <path
        fill="currentColor"
        d="M0,64 C240,120 480,0 720,48 C960,96 1200,120 1440,40 L1440,120 L0,120 Z"
      />
    </svg>
  );
}
