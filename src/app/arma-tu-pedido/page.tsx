import type { Metadata } from "next";
import { SitePage } from "@/components/layout/SitePage";
import { OrderBuilder } from "@/components/order/OrderBuilder";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: `Arma tu pedido | ${siteConfig.name}`,
  description: "Elige repostería o bebidas y envía tu pedido por WhatsApp.",
};

export default function BuildOrderPage() {
  return (
    <SitePage>
      <OrderBuilder />
    </SitePage>
  );
}
