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

const embedClasses: Record<SocialProfile["network"], string> = {
  instagram: "aspect-[328/620] w-[min(328px,80vw)] bg-cream",
  tiktok: "aspect-[300/560] w-[min(300px,80vw)] bg-black",
};

export function SocialCard({ profile }: SocialCardProps) {
  const Icon = socialIcons[profile.network];

  return (
    <article
      className={cn(
        "flex min-w-0 max-w-full basis-full flex-col gap-[18px] rounded-card p-6",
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
          variant={profile.network === "tiktok" ? "primary" : "dark"}
          className="ml-auto"
        >
          {profile.ctaLabel}
        </ButtonLink>
      </header>
      <ul className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [&>li:first-child]:ml-auto [&>li:last-child]:mr-auto">
        {profile.embeds.map((embed) => (
          <li key={embed.src} className={cn("shrink-0 snap-center", embedClasses[profile.network])}>
            <iframe
              src={embed.src}
              title={embed.title}
              allowFullScreen
              scrolling="no"
              className="h-full w-full rounded-photo border-0"
            />
          </li>
        ))}
      </ul>
    </article>
  );
}