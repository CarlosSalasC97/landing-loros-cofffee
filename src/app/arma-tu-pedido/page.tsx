import type { Metadata } from "next";
import { OrderBuilder } from "@/components/order/OrderBuilder";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: `Arma tu pedido | ${siteConfig.name}`,
  description: "Elige repostería o bebidas y envía tu pedido por WhatsApp.",
};

export default function BuildOrderPage() {
  return (
    <>
      <Header />
      <main>
        <Section tone="cream">
          <SectionHeading
            as="h1"
            align="center"
            eyebrow="Arma tu pedido"
            title="A tu gusto"
            description="Elige repostería o bebidas, arma tu pedido y envíanoslo por WhatsApp."
          />
          <OrderBuilder />
        </Section>
      </main>
      <Footer />
    </>
  );
}
