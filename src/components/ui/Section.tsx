import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Container } from "./Container";
import { Reveal } from "./Reveal";

export type SectionTone = "cream" | "brown" | "green" | "black";

interface SectionProps {
  id?: string;
  tone?: SectionTone;
  children: ReactNode;
  className?: string;
}

const toneClasses: Record<SectionTone, string> = {
  cream: "bg-cream text-black",
  brown: "bg-brown text-on-dark",
  green: "bg-green text-on-dark",
  black: "bg-black text-on-dark",
};

export function Section({ id, tone = "cream", children, className }: SectionProps) {
  return (
    <section
      id={id}
      className={cn("scroll-mt-20 py-[clamp(64px,9vw,96px)]", toneClasses[tone], className)}
    >
      <Reveal>
        <Container className="flex flex-col gap-10">{children}</Container>
      </Reveal>
    </section>
  );
}
