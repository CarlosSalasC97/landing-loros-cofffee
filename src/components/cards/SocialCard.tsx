import Image from "next/image";
import { socialIcons } from "@/components/icons";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { cn } from "@/lib/cn";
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

  return (
    <article
      className={cn(
        "flex flex-[1_1_420px] flex-col gap-[18px] rounded-card p-6",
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
    </article>
  );
}
