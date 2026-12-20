export const loyaltyProgram = {
  stampsForReward: 10,
  welcomeStamps: 2,
  reward: "malteada gratis",
  steps: [
    {
      title: "Regístrate",
      description: "Solo tu nombre y teléfono. Empiezas con 2 sellos de regalo.",
    },
    {
      title: "Compra y suma",
      description: "Cada compra de cualquier producto del menú suma 1 sello.",
    },
    {
      title: "Disfruta tu premio",
      description: "Con 10 sellos te llevas una malteada gratis.",
    },
  ],
} as const;
