export interface ImageAsset {
  src: string;
  alt: string;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  photo: ImageAsset;
}

export type ProductCategory = "bebidas" | "granos" | "reposteria";

export interface CategoryOption {
  id: ProductCategory | "todos";
  label: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: ProductCategory;
  /** Precio en colones. Si no se define, la tarjeta muestra "Consultar precio". */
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
}
