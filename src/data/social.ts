import type { ImageAsset, SocialProfile } from "@/types";

const buildPreviews = (network: string, count: number): ImageAsset[] =>
  Array.from({ length: count }, (_, index) => ({
    src: `/images/social/${network}-${index + 1}.jpg`,
    alt: `Publicación ${index + 1} de ${network}`,
  }));

/** Reemplaza `handle` y `url` por las cuentas reales. */
export const socialProfiles: SocialProfile[] = [
  {
    network: "instagram",
    label: "Instagram",
    handle: "@loroscoffee",
    url: "https://www.instagram.com/",
    ctaLabel: "Seguir",
    previews: buildPreviews("instagram", 6),
  },
  {
    network: "tiktok",
    label: "TikTok",
    handle: "@loroscoffee",
    url: "https://www.tiktok.com/",
    ctaLabel: "Ver videos",
    previews: buildPreviews("tiktok", 3),
  },
];
