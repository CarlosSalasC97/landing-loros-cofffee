import { formatPrice } from "@/lib/format";

const MINIMUM_PURCHASE = 1500;
const PURCHASE_RULE = `Cada compra de ${formatPrice(MINIMUM_PURCHASE)} o más suma 1 sello.`;

export const loyaltyProgram = {
  stampsForReward: 10,
  welcomeStamps: 2,
  minimumPurchase: MINIMUM_PURCHASE,
  purchaseRule: PURCHASE_RULE,
  reward: "malteada gratis",
  steps: [
    {
      title: "Regístrate",
      description: "Solo tu nombre y teléfono. Empiezas con 2 sellos de regalo.",
    },
    {
      title: "Compra y suma",
      description: PURCHASE_RULE,
    },
    {
      title: "Disfruta tu premio",
      description: "Con 10 sellos te llevas una malteada gratis.",
    },
  ],
} as const;
