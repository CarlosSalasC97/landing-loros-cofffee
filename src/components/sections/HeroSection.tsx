import Image from "next/image";
import { TeamMemberCard } from "@/components/cards/TeamMemberCard";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { siteConfig } from "@/data/site";
import { teamMembers } from "@/data/team";

export function HeroSection() {
  return (
    <section id="equipo" className="relative scroll-mt-20 overflow-hidden bg-brown text-cream">
      <Image
        src="/images/hero-bg.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-brown/[0.78]" aria-hidden="true" />

      <Container className="relative flex flex-col items-center gap-8 py-[clamp(72px,10vw,112px)]">
        <SectionHeading
          as="h1"
          align="center"
          eyebrow={siteConfig.tagline}
          title="Café hecho con calma, por gente que lo ama"
          description="Tostamos en casa cada semana, en lotes pequeños, y preparamos cada taza a mano. Somos un equipo de baristas, tostadores y reposteros que quiere que tu café sea el mejor momento del día."
        />

        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href="#catalogo">Ver catálogo</ButtonLink>
          <ButtonLink href="#contacto" variant="outline">
            Visítanos
          </ButtonLink>
        </div>

        <ul className="mt-6 flex w-full flex-wrap justify-center gap-5" aria-label="Nuestro equipo">
          {teamMembers.map((member) => (
            <li key={member.id} className="max-w-[260px] flex-[1_1_150px]">
              <TeamMemberCard member={member} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
