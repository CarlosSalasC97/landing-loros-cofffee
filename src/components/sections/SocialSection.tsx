import { SocialCard } from "@/components/cards/SocialCard";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { socialProfiles } from "@/data/social";

export function SocialSection() {
  return (
    <Section id="redes" tone="green" nextTone="black">
      <SectionHeading
        align="center"
        title="Síguenos"
        description="Lo que pasa detrás de la barra, todos los días."
      />
      <div className="flex flex-wrap gap-6">
        {socialProfiles.map((profile) => (
          <SocialCard key={profile.network} profile={profile} />
        ))}
      </div>
    </Section>
  );
}
