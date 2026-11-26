import Image from "next/image";
import { FamilyPortraitCard } from "@/components/cards/FamilyPortraitCard";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WaveDivider } from "@/components/ui/WaveDivider";
import { siteConfig } from "@/data/site";
import { familyPortrait } from "@/data/team";

export function HeroSection() {
  return (
    <section id="equipo" className="relative scroll-mt-20 overflow-hidden bg-brown text-cream">
      <Image
        src="/images/hero-bg.webp"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-brown/70 to-brown" aria-hidden="true" />

      <Container className="relative grid items-center gap-12 pb-[clamp(140px,16vw,200px)] pt-[clamp(56px,8vw,96px)] lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-8">
          <SectionHeading
            as="h1"
            eyebrow={siteConfig.tagline}
            title="Hecho en familia, con mucho cariño"
            description="Loro's Coffee es un negocio familiar de Río Claro. Preparamos cada crepa, malteada y café al momento, para que vivas tu momento más delicioso con nosotros."
          />
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="#catalogo">Ver catálogo</ButtonLink>
            <ButtonLink href="#contacto" variant="outline">
              Visítanos
            </ButtonLink>
          </div>
        </div>

        <FamilyPortraitCard portrait={familyPortrait} />
      </Container>
      <WaveDivider nextTone="cream" />
    </section>
  );
}
