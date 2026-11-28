import Image from "next/image";
import { cn } from "@/lib/cn";
import { buildInstagramReelEmbedUrl } from "@/lib/instagram";
import type { FamilyPortrait } from "@/types";

interface FamilyPortraitCardProps {
  portrait: FamilyPortrait;
}

function FamilyVideo({ reelId, title }: { reelId: string; title: string }) {
  return (
    <iframe
      src={buildInstagramReelEmbedUrl(reelId)}
      title={title}
      allowFullScreen
      scrolling="no"
      className="h-[clamp(520px,78vh,680px)] w-full overflow-hidden rounded-photo border-0 bg-black"
    />
  );
}

function FamilyPhoto({ portrait }: { portrait: FamilyPortrait }) {
  return (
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
  );
}

export function FamilyPortraitCard({ portrait }: FamilyPortraitCardProps) {
  const hasVideo = portrait.instagramReelId !== undefined;

  return (
    <figure
      className={cn(
        "m-0 rotate-2 rounded-card bg-cream p-3 pb-4 shadow-[0_24px_60px_rgba(0,0,0,0.45)] transition duration-300 hover:rotate-0",
        hasVideo && "mx-auto w-full max-w-[400px]",
      )}
    >
      {hasVideo ? (
        <FamilyVideo reelId={portrait.instagramReelId!} title={portrait.photo.alt} />
      ) : (
        <FamilyPhoto portrait={portrait} />
      )}
      {portrait.caption && (
        <figcaption className="mt-3 text-center font-heading text-xl text-brown">
          {portrait.caption}
        </figcaption>
      )}
    </figure>
  );
}
