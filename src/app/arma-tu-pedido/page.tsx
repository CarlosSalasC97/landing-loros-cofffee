import type { Metadata } from "next";
import { OrderBuilder } from "@/components/order/OrderBuilder";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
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
        <OrderBuilder />
      </main>
      <Footer />
    </>
  );
}
