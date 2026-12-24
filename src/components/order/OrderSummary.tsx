import { WhatsAppIcon } from "@/components/icons";
import { siteConfig } from "@/data/site";
import { formatPrice } from "@/lib/format";
import {
  buildOrderMessage,
  calculateItemTotal,
  calculateOrderTotal,
  describeSelection,
  findProduct,
} from "@/lib/order";
import { changeItemQuantity, clearOrder } from "@/lib/orderStore";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { OrderItem } from "@/types/order";
import { primaryButtonClasses } from "./buttonStyles";

interface OrderSummaryProps {
  customerName: string;
  items: OrderItem[];
}

const quantityButtonClasses =
  "inline-flex size-10 cursor-pointer items-center justify-center rounded-full border-2 border-cream-dark text-lg font-bold text-brown hover:border-orange";

export function OrderSummary({ customerName, items }: OrderSummaryProps) {
  const sendOrder = () => {
    const message = buildOrderMessage(customerName, items);
    window.open(buildWhatsAppUrl(siteConfig.whatsapp.international, message), "_blank", "noopener,noreferrer");
  };

  return (
    <section aria-labelledby="tu-pedido" className="flex flex-col gap-4 rounded-card bg-white p-4">
      <h3 id="tu-pedido" className="text-xl text-brown">
        Tu pedido
      </h3>
      <ul className="flex flex-col divide-y divide-cream-dark">
        {items.map((item) => {
          const label = findProduct(item.productId)?.label;

          return (
            <li key={item.id} className="flex flex-col gap-2 py-3">
              <div className="flex justify-between gap-3 font-bold text-brown">
                <span>{label}</span>
                <span>{formatPrice(calculateItemTotal(item))}</span>
              </div>
              <p className="text-sm text-muted">{describeSelection(item).join(" · ")}</p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => changeItemQuantity(item.id, -1)}
                  aria-label={item.quantity === 1 ? `Quitar ${label}` : `Restar ${label}`}
                  className={quantityButtonClasses}
                >
                  −
                </button>
                <span aria-live="polite" className="min-w-6 text-center font-bold">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => changeItemQuantity(item.id, 1)}
                  aria-label={`Sumar ${label}`}
                  className={quantityButtonClasses}
                >
                  +
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="flex justify-between border-t border-cream-dark pt-3 font-bold text-brown">
        <span>Total según menú</span>
        <span>{formatPrice(calculateOrderTotal(items))}</span>
      </p>
      <button type="button" onClick={sendOrder} className={primaryButtonClasses}>
        <WhatsAppIcon size={18} />
        Enviar pedido por WhatsApp
      </button>
      <button type="button" onClick={clearOrder} className="cursor-pointer text-sm font-semibold text-muted underline">
        Vaciar pedido
      </button>
    </section>
  );
}
