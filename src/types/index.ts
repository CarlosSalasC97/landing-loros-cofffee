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

export type ProductCategory = "crepas" | "malteadas" | "cafe";

export interface CategoryOption {
  id: ProductCategory | "todos";
  label: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: ProductCategory;
  /** Precio en colones. Si no se define, la tarjeta ofrece cotizar por WhatsApp. */
  price?: number;
  image: ImageAsset;
}

export type SocialNetwork = "instagram" | "tiktok";

export interface SocialProfile {
  network: SocialNetwork;
  label: string;
  handle: string;
  url: string;
  ctaLabel: string;
  previews: ImageAsset[];
  /** IDs de videos de TikTok (el número al final de la URL del video). Si existen, reemplazan a las previews. */
  tiktokVideoIds?: string[];
}
