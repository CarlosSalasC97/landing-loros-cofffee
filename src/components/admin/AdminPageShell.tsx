import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";

interface AdminPageShellProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function AdminPageShell({ title, description, children }: AdminPageShellProps) {
  return (
    <Container className="flex max-w-[640px] flex-col gap-8 py-14">
      <div className="flex flex-col gap-3">
        <span className="text-[13px] font-bold uppercase tracking-[3px] text-orange">Panel administrativo</span>
        <h1 className="text-[clamp(34px,5vw,46px)]">{title}</h1>
        <p className="text-lg text-muted">{description}</p>
      </div>
      {children}
    </Container>
  );
}
