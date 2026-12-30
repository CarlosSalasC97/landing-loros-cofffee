import Link from "next/link";
import { CardForm } from "@/components/loyalty/CardForm";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { lookUpCard } from "@/controllers/loyaltyController";
import { ORDER_PAGE_PATH } from "@/data/site";

export function CardLookup() {
  return (
    <Section tone="cream" className="flex-1 via-cream-dark to-cream!">
      <SectionHeading
        as="h1"
        align="center"
        eyebrow="Mi tarjeta"
        title="Consulta tus sellos"
        description="Escribe el nombre y el teléfono con los que registraste tu tarjeta."
      />
      <div className="mx-auto w-full max-w-lg rounded-card border-[3px] border-orange bg-cream p-6 shadow-2xl sm:p-8">
        <CardForm action={lookUpCard} submitLabel="Ver mis sellos" pendingLabel="Buscando tu tarjeta…" />
        <p className="mt-5 text-center text-sm text-muted">
          ¿Todavía no tienes tarjeta?{" "}
          <Link href={ORDER_PAGE_PATH} className="font-semibold underline">
            Regístrala al armar tu pedido
          </Link>
        </p>
      </div>
    </Section>
  );
}
