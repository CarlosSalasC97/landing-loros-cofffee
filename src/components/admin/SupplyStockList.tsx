import { SupplyStockItem } from "@/components/admin/SupplyStockItem";
import type { SupplySummary } from "@/models/supplyModel";

export function SupplyStockList({ supplies }: { supplies: SupplySummary[] }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-[28px]">Precios y existencias</h2>
      <p className="text-muted">Anota cuánto pagas y cuánto trae esa compra. Ej.: ₡4 500 por 1000 g.</p>
      {supplies.length === 0 && <p className="text-muted">Aún no hay insumos registrados.</p>}
      {supplies.length > 0 && (
        <ul className="rounded-card border-2 border-cream-dark bg-white px-5">
          {supplies.map((supply) => (
            <SupplyStockItem key={supply.id} {...supply} />
          ))}
        </ul>
      )}
    </section>
  );
}
