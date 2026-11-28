import { buildInstagramPostEmbedUrl, buildInstagramReelEmbedUrl } from "@/lib/instagram";
import { buildTikTokEmbedUrl } from "@/lib/tiktok";
import type { SocialProfile } from "@/types";

export const socialProfiles: SocialProfile[] = [
  {
    network: "instagram",
    label: "Instagram",
    handle: "@loros_coffe",
    url: "https://www.instagram.com/loros_coffe",
    ctaLabel: "Seguir",
    embeds: [
      { src: buildInstagramReelEmbedUrl("De49LITN9yy"), title: "Reel 1 de Instagram" },
      { src: buildInstagramPostEmbedUrl("DdaKBrWNUa9"), title: "Publicación de Instagram" },
      { src: buildInstagramReelEmbedUrl("DCqT-FWs2qC"), title: "Reel 2 de Instagram" },
      { src: buildInstagramReelEmbedUrl("DgGmqDLteiF"), title: "Reel 3 de Instagram" },
    ],
  },
  {
    network: "tiktok",
    label: "TikTok",
    handle: "@loroscoffee",
    url: "https://www.tiktok.com/@loroscoffee",
    ctaLabel: "Ver videos",
    embeds: [
      { src: buildTikTokEmbedUrl("7711078175689706759"), title: "Video 1 de TikTok" },
      { src: buildTikTokEmbedUrl("7705205947374914823"), title: "Video 2 de TikTok" },
      { src: buildTikTokEmbedUrl("7695969556619218183"), title: "Video 3 de TikTok" },
    ],
  },
];