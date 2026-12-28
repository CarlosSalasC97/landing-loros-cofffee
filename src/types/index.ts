export interface ImageAsset {
  src: string;
  alt: string;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface FamilyPortrait {
  photo: ImageAsset;
  caption?: string;
  /** ID del reel de Instagram (lo que va después de /reel/ en la URL). Si existe, reemplaza a la foto. */
  instagramReelId?: string;
}

export type SocialNetwork = "instagram" | "tiktok";

export interface SocialEmbed {
  src: string;
  title: string;
}

export interface SocialProfile {
  network: SocialNetwork;
  label: string;
  handle: string;
  url: string;
  ctaLabel: string;
  embeds: SocialEmbed[];
}
