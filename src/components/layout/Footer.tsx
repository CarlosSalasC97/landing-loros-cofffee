import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/data/site";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-brown-light bg-brown text-sm text-on-dark">
      <Container className="flex flex-wrap justify-between gap-x-6 gap-y-2 py-[22px]">
        <span>
          © {currentYear} {siteConfig.name}
        </span>
        <span>WhatsApp {siteConfig.whatsapp.display}</span>
      </Container>
    </footer>
  );
}
