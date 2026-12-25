import type { ReactNode } from "react";

export function ReportCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-card border-2 border-cream-dark bg-white p-5">
      <h2 className="mb-3 text-xl">{title}</h2>
      {children}
    </section>
  );
}
