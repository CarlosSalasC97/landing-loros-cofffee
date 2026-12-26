import { WhatsAppIcon } from "@/components/icons";
import { siteConfig } from "@/data/site";
import { formatPrice } from "@/lib/format";
import { buildOrderMessage, calculateOrderTotal } from "@/lib/order";
import { changeItemQuantity, clearOrder } from "@/lib/orderStore";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { OrderItem } from "@/types/order";
import { primaryButtonClasses } from "./buttonStyles";
import { OrderItemList } from "./OrderItemList";

interface OrderSummaryProps {
  customerName: string;
  items: OrderItem[];
}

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
      <OrderItemList items={items} onChangeQuantity={changeItemQuantity} />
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
