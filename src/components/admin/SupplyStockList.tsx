"use client";

import { useState } from "react";
import { SupplyStockItem } from "@/components/admin/SupplyStockItem";
import { fieldControlClasses } from "@/components/ui/fieldStyles";
import { matchesSearch } from "@/lib/search";
import type { SupplySummary } from "@/models/supplyModel";

export function SupplyStockList({ supplies }: { supplies: SupplySummary[] }) {
  const [search, setSearch] = useState("");
  const matchCount = supplies.filter(({ name }) => matchesSearch(name, search)).length;

  if (supplies.length === 0) return <p className="text-muted">Aún no hay insumos registrados.</p>;

  return (
    <section className="flex flex-col gap-3">
      <input
        type="search"
        aria-label="Buscar insumo"
        placeholder={`Buscar entre ${supplies.length} insumos`}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className={fieldControlClasses}
      />
      {matchCount === 0 && <p className="text-muted">Ningún insumo coincide con la búsqueda.</p>}
      <ul hidden={matchCount === 0} className="rounded-card border-2 border-cream-dark bg-white px-4">
        {supplies.map((supply) => (
          // Ocultar en vez de desmontar conserva lo escrito sin guardar al cambiar la búsqueda.
          <li key={supply.id} hidden={!matchesSearch(supply.name, search)} className="border-b border-cream-dark last:border-b-0">
            <SupplyStockItem {...supply} />
          </li>
        ))}
      </ul>
    </section>
  );
}
