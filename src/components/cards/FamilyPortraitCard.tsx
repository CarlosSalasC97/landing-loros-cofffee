import Image from "next/image";
import type { FamilyPortrait } from "@/types";

interface FamilyPortraitCardProps {
  portrait: FamilyPortrait;
}

export function FamilyPortraitCard({ portrait }: FamilyPortraitCardProps) {
  return (
    <figure className="m-0 rotate-2 rounded-card bg-cream p-3 pb-4 shadow-[0_24px_60px_rgba(0,0,0,0.45)] transition duration-300 hover:rotate-0">
      <div className="relative aspect-[4/3] overflow-hidden rounded-photo">
        <Image
          src={portrait.photo.src}
          alt={portrait.photo.alt}
          fill
          priority
          sizes="(max-width: 1024px) 90vw, 560px"
          className="object-cover"
        />
      </div>
      <figcaption className="mt-3 text-center font-heading text-xl text-brown">
        {portrait.caption}
      </figcaption>
    </figure>
  );
}
