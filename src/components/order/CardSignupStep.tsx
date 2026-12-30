import Image from "next/image";
import { useEffect } from "react";
import { CardForm } from "@/components/loyalty/CardForm";
import { Container } from "@/components/ui/Container";
import { registerCard, type RegisterCardState } from "@/controllers/loyaltyController";
import { loyaltyProgram } from "@/data/loyalty";
import { siteConfig } from "@/data/site";
import { readField } from "@/lib/formData";
import { normalizePhone } from "@/lib/phone";
import type { Customer } from "@/types/order";

interface CardSignupStepProps {
  customer: Customer;
  onContinue: (customer: Customer) => void;
  onBack: () => void;
}

export function CardSignupStep({ customer, onContinue, onBack }: CardSignupStepProps) {
  // El cliente llega desplazado desde el formulario anterior y no vería el inicio de esta pantalla.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  // Una falla de la base o de la red nunca debe frenar una venta: se sigue al menú sin tarjeta.
  const register = async (previousState: RegisterCardState, formData: FormData): Promise<RegisterCardState> => {
    const typedCustomer = {
      name: readField(formData, "name"),
      phone: normalizePhone(readField(formData, "phone")) ?? customer.phone,
    };
    try {
      const state = await registerCard(previousState, formData);
      if (state.registeredCard) onContinue(state.registeredCard);
      else if (state.canContinue) onContinue(typedCustomer);
      return state;
    } catch (error) {
      console.error("Error al registrar la tarjeta:", error);
      onContinue(typedCustomer);
      return {};
    }
  };

  return (
    <div className="min-h-screen bg-cream">
      <section className="relative overflow-hidden bg-gradient-to-b from-black to-brown pb-36 pt-14 text-cream">
        <Container className="flex flex-col items-center gap-5 text-center">
          <Image
            src="/images/logo.png"
            alt={`Logo de ${siteConfig.name}`}
            width={168}
            height={154}
            priority
            className="h-auto w-36 rounded-full border-[3px] border-orange bg-cream p-1 sm:w-40"
          />
          <span className="text-[13px] font-bold uppercase tracking-[3px] text-orange">Tarjeta de lealtad digital</span>
          <h1 className="text-[clamp(38px,7vw,56px)]">{siteConfig.name}</h1>
          <p className="max-w-[520px] text-lg opacity-92">
            Junta {loyaltyProgram.stampsForReward} sellos y llévate una{" "}
            <strong className="text-orange">{loyaltyProgram.reward}</strong>. Tu tarjeta vive en tu celular, sin
            descargar nada.
          </p>
        </Container>
      </section>

      <Container className="relative -mt-24 flex max-w-[480px]! flex-col gap-14 pb-16">
        <div className="rounded-card border-[3px] border-orange bg-cream p-7 shadow-2xl sm:p-8">
          <div className="mb-6 flex flex-col gap-1">
            <h2 className="text-[28px]">Crea tu tarjeta</h2>
            <p className="text-sm text-muted">
              Ese número todavía no tiene tarjeta. Regístrala para seguir con tu pedido: empiezas con{" "}
              {loyaltyProgram.welcomeStamps} sellos de regalo.
            </p>
          </div>
          <CardForm
            action={register}
            initialName={customer.name}
            initialPhone={customer.phone}
            submitLabel="Registrar y continuar"
            pendingLabel="Creando tu tarjeta…"
          />
          <button
            type="button"
            onClick={onBack}
            className="mt-5 w-full cursor-pointer text-sm font-semibold text-muted underline"
          >
            Cambiar mis datos
          </button>
        </div>

        <section aria-labelledby="como-funciona" className="flex flex-col gap-6">
          <h2 id="como-funciona" className="text-center text-[30px]">
            Cómo funciona
          </h2>
          <ol className="flex flex-col gap-4">
            {loyaltyProgram.steps.map((step, index) => (
              <li key={step.title} className="flex items-start gap-4 rounded-card bg-cream-dark p-5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-orange font-heading text-lg text-black">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-xl">{step.title}</h3>
                  <p className="text-[15px] text-muted">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </Container>
    </div>
  );
}
