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
    url: "https://www.tiktok.com/@loroscoffee",
    ctaLabel: "Ver videos",
    previews: [],
    tiktokVideoIds: ["7711078175689706759", "7705205947374914823", "7695969556619218183"],
  },
];
