"use client";

import { Check, Columns2, Home, ImageUp, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";

import { Logo } from "@/components/site-header";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useWorkspace } from "@/lib/workspace";

type Etapa = {
  href: string;
  rotulo: string;
  icone: ComponentType<{ className?: string }>;
  feito: boolean;
  liberado: boolean;
  contador?: number;
  dica: string;
};

export function AppSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const { previewUrl, arquivo, info, filtros, resultados } = useWorkspace();

  const etapas: Etapa[] = [
    { href: "/app/imagem", rotulo: "Imagem", icone: ImageUp, feito: !!arquivo, liberado: true, dica: "" },
    {
      href: "/app/filtros",
      rotulo: "Filtros",
      icone: SlidersHorizontal,
      feito: filtros.length > 0,
      liberado: !!arquivo,
      contador: filtros.length || undefined,
      dica: "Importe uma imagem primeiro",
    },
    {
      href: "/app/resultados",
      rotulo: "Resultados",
      icone: Columns2,
      feito: resultados.some((r) => r.status === "ok"),
      liberado: resultados.length > 0,
      contador: resultados.length || undefined,
      dica: "Aplique filtros para ver os resultados",
    },
  ];

  return (
    <Sidebar>
      <SidebarHeader className="px-4 py-3">
        <Logo />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Etapas</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {etapas.map((e, i) => {
                const Icone = e.icone;
                const ativo = pathname === e.href;
                const conteudo = (
                  <>
                    <Icone className="size-4" />
                    <span>
                      {i + 1}. {e.rotulo}
                    </span>
                    {e.feito && !e.contador && <Check className="ml-auto size-3.5 text-primary" aria-label="concluída" />}
                    {e.contador && (
                      <Badge variant="secondary" className="ml-auto h-5 min-w-5 justify-center px-1.5">
                        {e.contador}
                      </Badge>
                    )}
                  </>
                );
                return (
                  <SidebarMenuItem key={e.href}>
                    {e.liberado ? (
                      <SidebarMenuButton
                        isActive={ativo}
                        render={<Link href={e.href} aria-current={ativo ? "page" : undefined} onClick={() => setOpenMobile(false)} />}
                      >
                        {conteudo}
                      </SidebarMenuButton>
                    ) : (
                      <SidebarMenuButton disabled title={e.dica} aria-disabled className="opacity-50">
                        {conteudo}
                      </SidebarMenuButton>
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Geral</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton render={<Link href="/" />}>
                  <Home className="size-4" />
                  <span>Início</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="gap-3 p-3">
        {previewUrl && arquivo && info && (
          <div className="flex items-center gap-3 rounded-lg border bg-background/50 p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewUrl} alt="Miniatura da imagem carregada" className="size-10 shrink-0 rounded object-cover" />
            <div className="min-w-0 text-xs">
              <p className="truncate font-medium" title={arquivo.name}>{arquivo.name}</p>
              <p className="text-muted-foreground">
                {info.largura}×{info.altura} · {info.tipo === "cinza" ? "cinza 8 bits" : "RGB 24 bits"}
              </p>
            </div>
          </div>
        )}
        <div className="flex items-center justify-between px-1 text-xs text-muted-foreground">
          <span>Tema</span>
          <ThemeToggle />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
