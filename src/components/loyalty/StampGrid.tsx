import Image from "next/image";
import { loyaltyProgram } from "@/data/loyalty";
import { cn } from "@/lib/cn";

export function StampGrid({ stamps }: { stamps: number }) {
  const slots = Array.from({ length: loyaltyProgram.stampsForReward }, (_, index) => index < stamps);

  return (
    <ol
      className="grid grid-cols-5 gap-3"
      aria-label={`${stamps} de ${loyaltyProgram.stampsForReward} sellos`}
    >
      {slots.map((isStamped, index) => (
        <li
          key={index}
          className={cn(
            "flex aspect-square items-center justify-center rounded-full border-2",
            isStamped ? "border-orange bg-cream shadow-md" : "border-dashed border-cream-dark/40 bg-white/5",
          )}
        >
          {isStamped ? (
            <Image src="/images/logo.png" alt="" width={56} height={51} className="h-auto w-4/5" />
          ) : (
            <span className="text-sm font-bold text-cream-dark/50">{index + 1}</span>
          )}
        </li>
      ))}
    </ol>
  );
}
