import { RegisterCardForm } from "@/components/loyalty/RegisterCardForm";
import { registerCardForOrder, type RegisterCardState } from "@/controllers/loyaltyController";
import { loyaltyProgram } from "@/data/loyalty";
import { readField } from "@/lib/formData";
import { normalizePhone } from "@/lib/phone";
import type { Customer } from "@/types/order";

interface CardSignupStepProps {
  customer: Customer;
  onContinue: (customer: Customer) => void;
  onBack: () => void;
}

export function CardSignupStep({ customer, onContinue, onBack }: CardSignupStepProps) {
  // Una falla de la base o de la red nunca debe frenar una venta: se sigue al menú sin tarjeta.
  const register = async (previousState: RegisterCardState, formData: FormData): Promise<RegisterCardState> => {
    const typedCustomer = {
      name: readField(formData, "name"),
      phone: normalizePhone(readField(formData, "phone")) ?? customer.phone,
    };
    try {
      const state = await registerCardForOrder(previousState, formData);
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
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h2 className="text-[28px] text-brown">Crea tu tarjeta</h2>
        <p className="text-sm text-muted">
          Ese número todavía no tiene tarjeta. Regístrala para seguir con tu pedido: empiezas con{" "}
          {loyaltyProgram.welcomeStamps} sellos de regalo.
        </p>
      </div>
      <RegisterCardForm
        action={register}
        initialName={customer.name}
        initialPhone={customer.phone}
        submitLabel="Registrar y continuar"
      />
      <button type="button" onClick={onBack} className="cursor-pointer text-sm font-semibold text-muted underline">
        Cambiar mis datos
      </button>
    </div>
  );
}
