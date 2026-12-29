import { WhatsAppIcon } from "@/components/icons";
import { siteConfig } from "@/data/site";
import { formatPrice } from "@/lib/format";
import { buildOrderMessage, calculateOrderTotal } from "@/lib/order";
import { changeItemQuantity, clearOrder } from "@/lib/orderStore";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Customer, OrderItem } from "@/types/order";
import { primaryButtonClasses } from "./buttonStyles";
import { OrderItemList } from "./OrderItemList";

interface OrderSummaryProps {
  customer: Customer;
  items: OrderItem[];
  onSend: () => void;
}

export function OrderSummary({ customer, items, onSend }: OrderSummaryProps) {
  const orderUrl = buildWhatsAppUrl(siteConfig.whatsapp.international, buildOrderMessage(customer, items));

  // Se difiere para que el enlace abra WhatsApp antes de que el resumen desaparezca.
  const sendOrder = () => setTimeout(onSend);

  return (
    <section aria-labelledby="tu-pedido" className="flex flex-col gap-4 rounded-card bg-white p-4">
      <h3 id="tu-pedido" className="text-xl text-brown">
        Tu pedido
      </h3>
      <OrderItemList items={items} onChangeQuantity={changeItemQuantity} />
      <p className="flex justify-between border-t border-cream-dark pt-3 font-bold text-brown">
        <span>Total según menú</span>
        <span>{formatPrice(calculateOrderTotal(items))}</span>
      </p>
      {/* Enlace y no window.open: los bloqueadores y navegadores internos de apps lo frenan sin avisar. */}
      <a href={orderUrl} target="_blank" rel="noopener noreferrer" onClick={sendOrder} className={primaryButtonClasses}>
        <WhatsAppIcon size={18} />
        Enviar pedido por WhatsApp
      </a>
      <button type="button" onClick={clearOrder} className="cursor-pointer text-sm font-semibold text-muted underline">
        Vaciar pedido
      </button>
    </section>
  );
}
