import type { ReactNode } from "react";

import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function PageHeader({ titulo, descricao, acoes }: { titulo: string; descricao?: string; acoes?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 flex min-h-14 flex-wrap items-center gap-3 border-b bg-background/80 px-4 py-2 backdrop-blur-lg">
      <SidebarTrigger aria-label="Abrir ou fechar a barra lateral" />
      <Separator orientation="vertical" className="h-5" />
      <div className="min-w-0 flex-1">
        <h1 className="truncate font-semibold leading-tight">{titulo}</h1>
        {descricao && <p className="truncate text-xs text-muted-foreground">{descricao}</p>}
      </div>
      {acoes && <div className="flex items-center gap-2">{acoes}</div>}
    </header>
  );
}
