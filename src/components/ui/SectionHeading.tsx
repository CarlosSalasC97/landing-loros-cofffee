import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  title: string;
  eyebrow?: string;
  description?: string;
  align?: "start" | "center";
  as?: "h1" | "h2";
  className?: string;
}

const alignClasses = {
  start: "items-start text-left",
  center: "mx-auto items-center text-center",
};

export function SectionHeading({
  title,
  eyebrow,
  description,
  align = "start",
  as: Heading = "h2",
  className,
}: SectionHeadingProps) {
  const titleClasses =
    Heading === "h1"
      ? "max-w-[860px] text-[clamp(42px,7vw,68px)]"
      : "text-[clamp(34px,5vw,46px)]";

  return (
    <div className={cn("flex flex-col gap-3", alignClasses[align], className)}>
      {eyebrow && (
        <span className="text-[13px] font-bold uppercase tracking-[3px] text-orange">{eyebrow}</span>
      )}
      <Heading className={titleClasses}>{title}</Heading>
      {description && <p className="max-w-[660px] text-lg opacity-92">{description}</p>}
    </div>
  );
}
