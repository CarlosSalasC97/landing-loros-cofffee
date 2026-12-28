import Image from "next/image";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import menuImage from "../../../public/images/menu/menu.jpg";

export function CatalogSection() {
  return (
    <Section id="catalogo" tone="cream" nextTone="green">
      <SectionHeading
        eyebrow="Catálogo"
        title="Nuestro menú"
        description="Bebidas calientes, bebidas frías y repostería, solo para llevar. Toca el menú para verlo en grande."
      />
      <a
        href={menuImage.src}
        target="_blank"
        rel="noopener noreferrer"
        className="mx-auto block w-full max-w-[640px] overflow-hidden rounded-card shadow-lg"
      >
        <Image
          src={menuImage}
          alt="Menú de Loro's Coffee con precios de bebidas calientes, bebidas frías, repostería y extras"
          sizes="(min-width: 640px) 640px, 100vw"
          className="h-auto w-full"
        />
      </a>
    </Section>
  );
}
