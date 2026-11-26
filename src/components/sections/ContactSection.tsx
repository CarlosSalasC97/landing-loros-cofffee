import type { ReactNode } from "react";
import { ClockIcon, MapPinIcon, WhatsAppIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { siteConfig } from "@/data/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface ContactItemProps {
  icon: ReactNode;
  label: string;
  value: string;
}

function ContactItem({ icon, label, value }: ContactItemProps) {
  return (
    <li className="flex items-start gap-3.5">
      <span className="inline-flex rounded-photo bg-brown p-2.5 text-orange">{icon}</span>
      <div>
        <span className="text-[13px] font-bold uppercase tracking-[1px] text-orange">{label}</span>
        <p className="text-[17px]">{value}</p>
      </div>
    </li>
  );
}

export function ContactSection() {
  const { whatsapp } = siteConfig;
  const whatsappUrl = buildWhatsAppUrl(whatsapp.international, whatsapp.defaultMessage);

  return (
    <Section id="contacto" tone="black">
      <div className="flex flex-wrap items-stretch gap-12">
        <div className="flex flex-[1_1_380px] flex-col gap-7">
          <SectionHeading
            title="Contáctanos"
            description="Pedidos para eventos, café para tu oficina o simplemente para saludar."
          />
          <ul className="flex flex-col gap-[18px]">
            <ContactItem icon={<WhatsAppIcon />} label="WhatsApp" value={whatsapp.display} />
            <ContactItem icon={<MapPinIcon />} label="Dirección" value={siteConfig.address} />
            <ContactItem icon={<ClockIcon />} label="Horario" value={siteConfig.hours} />
          </ul>
          <ButtonLink href={whatsappUrl} external className="self-start">
            <WhatsAppIcon size={20} />
            Escríbenos por WhatsApp
          </ButtonLink>
        </div>

        <div className="relative min-h-80 flex-[1_1_420px] overflow-hidden rounded-card border-[3px] border-orange">
          <iframe
            src={siteConfig.mapsEmbedUrl}
            title="Mapa con la ubicación de la cafetería"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0"
          />
          <a
            href={siteConfig.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-4 left-4 rounded-full bg-black px-4 py-2.5 text-sm font-bold text-cream no-underline transition-colors duration-200 hover:bg-brown"
          >
            Abrir en Google Maps
          </a>
        </div>
      </div>
    </Section>
  );
}
