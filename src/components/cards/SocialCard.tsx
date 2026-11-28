import Image from "next/image";
import { socialIcons } from "@/components/icons";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { cn } from "@/lib/cn";
import { buildTikTokEmbedUrl } from "@/lib/tiktok";
import type { SocialProfile } from "@/types";

interface SocialCardProps {
  profile: SocialProfile;
}

const networkClasses: Record<SocialProfile["network"], string> = {
  instagram: "bg-cream text-black",
  tiktok: "bg-black text-cream",
};

export function SocialCard({ profile }: SocialCardProps) {
  const Icon = socialIcons[profile.network];
  const isVertical = profile.network === "tiktok";
  const hasVideos = profile.tiktokVideoIds !== undefined;

  return (
    <article
      className={cn(
        hasVideos ? "basis-full" : "flex-[1_1_420px]",
        "min-w-0 max-w-full",
        "flex flex-col gap-[18px] rounded-card p-6",
        networkClasses[profile.network],
      )}
    >
      <header className="flex flex-wrap items-center gap-3">
        <Icon size={32} />
        <div>
          <h3 className="font-text text-[17px] font-bold">{profile.label}</h3>
          <p className="text-sm opacity-80">{profile.handle}</p>
        </div>
        <ButtonLink
          href={profile.url}
          external
          variant={isVertical ? "primary" : "dark"}
          className="ml-auto"
        >
          {profile.ctaLabel}
        </ButtonLink>
      </header>
      {hasVideos ? (
        <ul className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 lg:justify-center">
          {profile.tiktokVideoIds!.map((videoId, index) => (
            <li key={videoId} className="aspect-[300/560] w-[min(300px,80vw)] shrink-0 snap-center">
              <iframe
                src={buildTikTokEmbedUrl(videoId)}
                title={`Video ${index + 1} de TikTok`}
                allowFullScreen
                scrolling="no"
                className="h-full w-full rounded-photo border-0 bg-black"
              />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid grid-cols-3 gap-2">
          {profile.previews.map((preview) => (
            <li
              key={preview.src}
              className={cn(
                "relative overflow-hidden rounded-photo",
                isVertical ? "aspect-[9/16]" : "aspect-square",
              )}
            >
              <Image
                src={preview.src}
                alt={preview.alt}
                fill
                sizes="(max-width: 900px) 30vw, 160px"
                className="object-cover"
              />
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
