import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CardStampList } from "@/components/admin/CardStampList";
import { CardStampPanel } from "@/components/admin/CardStampPanel";
import { Container } from "@/components/ui/Container";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import { siteConfig } from "@/data/site";
import { normalizePhone } from "@/lib/phone";
import { getSession } from "@/lib/session";
import { findCardByPhone, findUndoableMovement, listCards, type LoyaltyCard } from "@/models/loyaltyCardModel";

export const metadata: Metadata = {
  title: `Panel | ${siteConfig.name}`,
  robots: { index: false },
};

const noticeMessages: Record<string, string> = {
  sellado: "Sello agregado.",
  canjeado: "Premio canjeado. La tarjeta vuelve a empezar.",
  "tarjeta-llena": "La tarjeta ya está llena: canjea el premio antes de sumar más sellos.",
  "sin-premio": "Esta tarjeta todavía no tiene premio para canjear.",
  deshecho: "Movimiento eliminado. La tarjeta quedó como antes.",
  "sin-cambios": "No se eliminó nada: la tarjeta ya había cambiado.",
};

interface AdminPageProps {
  searchParams: Promise<{ telefono?: string; aviso?: string }>;
}

async function searchCard(rawPhone: string | undefined): Promise<{ card: LoyaltyCard | null; error?: string }> {
  if (!rawPhone) return { card: null };
  const phone = normalizePhone(rawPhone);
  if (!phone) return { card: null, error: "Escribe un número de 8 dígitos." };
  const card = await findCardByPhone(phone);
  return card ? { card } : { card: null, error: "No hay ninguna tarjeta con ese teléfono." };
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { telefono, aviso } = await searchParams;
  const [{ card, error }, cards] = await Promise.all([searchCard(telefono), listCards()]);
  const undoableMovement = card ? await findUndoableMovement(card.id) : null;
  const notice = aviso ? noticeMessages[aviso] : undefined;

  return (
    <Container className="flex max-w-[640px] flex-col gap-8 py-14">
      <div className="flex flex-col gap-3">
        <span className="text-[13px] font-bold uppercase tracking-[3px] text-orange">Panel administrativo</span>
        <h1 className="text-[clamp(34px,5vw,46px)]">Hola, {session.name}</h1>
        <p className="text-lg text-muted">
          Los sellos se suman al registrar la comanda. Busca la tarjeta por teléfono para canjear un premio o corregir
          un sello.
        </p>
      </div>

      <form method="get" className="flex flex-wrap items-end gap-3">
        <div className="min-w-[220px] flex-1">
          <TextField
            label="Teléfono del cliente"
            name="telefono"
            type="tel"
            inputMode="numeric"
            placeholder="8888-8888"
            defaultValue={telefono}
            required
            hasError={Boolean(error)}
          />
        </div>
        <SubmitButton variant="dark">Buscar</SubmitButton>
      </form>

      {notice && (
        <p role="status" className="rounded-photo bg-green px-4 py-3 text-sm font-semibold text-cream">
          {notice}
        </p>
      )}
      {error && <p className="font-semibold text-red">{error}</p>}
      {card && <CardStampPanel card={card} undoableMovement={undoableMovement} />}
      <CardStampList cards={cards} />
    </Container>
  );
}
