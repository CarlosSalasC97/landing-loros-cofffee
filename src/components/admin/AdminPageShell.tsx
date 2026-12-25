import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";

interface AdminPageShellProps {
  title: string;
  description: string;
  children: ReactNode;
  isWide?: boolean;
}

export function AdminPageShell({ title, description, children, isWide = false }: AdminPageShellProps) {
  return (
    <Container className={cn("flex flex-col gap-8 py-14", !isWide && "max-w-[640px]")}>
      <div className="flex flex-col gap-3">
        <span className="text-[13px] font-bold uppercase tracking-[3px] text-orange">Panel administrativo</span>
        <h1 className="text-[clamp(34px,5vw,46px)]">{title}</h1>
        <p className="text-lg text-muted">{description}</p>
      </div>
      {children}
    </Container>
  );
}
