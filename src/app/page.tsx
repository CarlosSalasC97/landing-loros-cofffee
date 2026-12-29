import { SitePage } from "@/components/layout/SitePage";
import { CatalogSection } from "@/components/sections/CatalogSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { SocialSection } from "@/components/sections/SocialSection";

export default function HomePage() {
  return (
    <SitePage>
      <HeroSection />
      <CatalogSection />
      <SocialSection />
      <ContactSection />
    </SitePage>
  );
}
