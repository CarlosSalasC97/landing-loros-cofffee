import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { CatalogSection } from "@/components/sections/CatalogSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { SocialSection } from "@/components/sections/SocialSection";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <HeroSection />
        <CatalogSection />
        <SocialSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
