import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SitePage } from "@/components/layout/SitePage";
import { CardLookup } from "@/components/loyalty/CardLookup";
import { siteConfig } from "@/data/site";
import { getRememberedCardCode } from "@/lib/cardCookie";
import { findCardByCode } from "@/models/loyaltyCardModel";

export const metadata: Metadata = {
  title: `Mi tarjeta | ${siteConfig.name}`,
  description: "Consulta los sellos de tu tarjeta de lealtad.",
};

export default async function CardLookupPage() {
  const rememberedCardCode = await getRememberedCardCode();
  const rememberedCard = rememberedCardCode ? await findCardByCode(rememberedCardCode) : null;
  if (rememberedCard) redirect(`/tarjeta/${rememberedCard.code}`);

  return (
    <SitePage>
      <CardLookup />
    </SitePage>
  );
}
