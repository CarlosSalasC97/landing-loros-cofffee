import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Container } from "./Container";
import { Reveal } from "./Reveal";
import { WaveDivider } from "./WaveDivider";

export type SectionTone = "cream" | "brown" | "green" | "black";

interface SectionProps {
  id?: string;
  tone?: SectionTone;
  /** Tono de la sección que sigue: dibuja una ola de transición hacia ella. */
  nextTone?: SectionTone;
  children: ReactNode;
  className?: string;
}

const toneClasses: Record<SectionTone, string> = {
  cream: "bg-gradient-to-b from-cream to-cream-dark text-black",
  brown: "bg-gradient-to-b from-brown to-brown-light text-on-dark",
  green: "bg-gradient-to-b from-green to-green-dark text-on-dark",
  black: "bg-gradient-to-b from-black to-brown text-on-dark",
};

const paddingClasses = "pt-[clamp(64px,9vw,96px)]";
const paddingWithWaveClasses = "pb-[clamp(120px,15vw,176px)]";
const paddingWithoutWaveClasses = "pb-[clamp(64px,9vw,96px)]";

export function Section({ id, tone = "cream", nextTone, children, className }: SectionProps) {
  return (
    <section
      id={id}
      className={cn(
        "relative scroll-mt-20",
        paddingClasses,
        nextTone ? paddingWithWaveClasses : paddingWithoutWaveClasses,
        toneClasses[tone],
        className,
      )}
    >
      <Reveal>
        <Container className="flex flex-col gap-10">{children}</Container>
      </Reveal>
      {nextTone && <WaveDivider nextTone={nextTone} />}
    </section>
  );
}
