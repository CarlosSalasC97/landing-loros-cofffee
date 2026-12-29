import { redirect } from "next/navigation";
import { ORDER_PAGE_PATH } from "@/data/site";
import { getRememberedCardCode } from "@/lib/cardCookie";
import { findCardByCode } from "@/models/loyaltyCardModel";

// Se conserva como redirección para que los enlaces y códigos QR ya compartidos sigan funcionando.
export default async function LoyaltyLandingPage() {
  const rememberedCardCode = await getRememberedCardCode();
  const rememberedCard = rememberedCardCode ? await findCardByCode(rememberedCardCode) : null;
  redirect(rememberedCard ? `/tarjeta/${rememberedCard.code}` : ORDER_PAGE_PATH);
}
