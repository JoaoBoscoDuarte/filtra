"use client";

import {
  BookOpen,
  ChevronDown,
  Download,
  FlaskConical,
  FolderOpen,
  Home,
  ImagePlus,
  Library,
  Loader2,
  PackageOpen,
  Play,
  Share2,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";
import type { ReactNode } from "react";

import { useEditor, type ModoVisualizacao } from "@/components/editor/editor-context";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Kbd } from "@/components/ui/kbd";
import { Separator } from "@/components/ui/separator";
import { useAtalho } from "@/lib/atalho";
import { cn } from "@/lib/utils";
import { useWorkspace, type ModoAplicacao } from "@/lib/workspace";

function Menu({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" className="px-2.5 font-normal text-muted-foreground hover:text-foreground aria-expanded:text-foreground" />}
      >
        {rotulo}
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64">{children}</DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Itens de exportação, usados no menu Exportar e no botão da direita. */
function ItensExportar() {
  const w = useWorkspace();
  const e = useEditor();
  const prontos = w.resultados.filter((r) => r.status === "ok");
  const selecionados = prontos.filter((r) => w.selecionados.has(r.uid));
  const emFocoPronto = e.resultadoEmFoco?.status === "ok";
  return (
    <>
      <DropdownMenuItem onClick={() => e.resultadoEmFoco && e.exportar([e.resultadoEmFoco])} disabled={!emFocoPronto}>
        <Download /> Baixar resultado em foco
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => void e.compartilharEmFoco()} disabled={!emFocoPronto}>
        <Share2 /> Compartilhar resultado em foco
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={() => e.exportar(selecionados)} disabled={!selecionados.length}>
        <Download /> Baixar selecionados{selecionados.length ? ` (${selecionados.length})` : ""}
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => e.exportar(prontos)} disabled={!prontos.length || w.aplicando}>
        <PackageOpen /> Baixar todos (.zip)
      </DropdownMenuItem>
    </>
  );
}

/** Abas de documento no centro: Início e a imagem aberta (com botão de fechar). */
function Abas() {
  const w = useWorkspace();
  const e = useEditor();
  const aba = "group/aba relative flex h-9 min-w-0 items-center gap-2 rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/50";
  const ativa = "bg-background text-foreground shadow-sm ring-1 ring-border";
  const inativa = "text-muted-foreground hover:bg-background/60 hover:text-foreground";

  return (
    <div role="tablist" aria-label="Telas" className="flex min-w-0 items-center gap-1">
      <button type="button" role="tab" aria-selected={e.tela === "inicio"} onClick={() => e.setTela("inicio")} className={cn(aba, e.tela === "inicio" ? ativa : inativa)}>
        <Home className="size-3.5 shrink-0" />
        <span className="hidden sm:inline">Início</span>
      </button>

      <div className={cn(aba, "p-0", e.tela === "editor" ? ativa : inativa)}>
        <button
          type="button"
          role="tab"
          aria-selected={e.tela === "editor"}
          onClick={() => e.setTela("editor")}
          className={cn("flex h-full min-w-0 items-center gap-2 rounded-md pl-2 outline-none focus-visible:ring-2 focus-visible:ring-ring/50", w.arquivo ? "pr-1" : "pr-3")}
        >
          {w.previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={w.previewUrl} alt="" className="size-6 shrink-0 rounded-sm object-cover ring-1 ring-border" />
          ) : (
            <ImagePlus className="ml-1 size-3.5 shrink-0" />
          )}
          <span className="max-w-48 truncate">{w.arquivo?.name ?? "Editor"}</span>
          {w.aplicando && <Loader2 className="size-3 shrink-0 animate-spin text-muted-foreground" aria-label="processando" />}
        </button>
        {w.arquivo && (
          <button
            type="button"
            onClick={w.removerImagem}
            aria-label={`Fechar ${w.arquivo.name}`}
            title="Fechar imagem"
            className="mr-1 grid size-5 shrink-0 place-items-center rounded text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <X className="size-3" />
          </button>
        )}
      </div>
    </div>
  );
}

export function MenuBar() {
  const w = useWorkspace();
  const e = useEditor();
  const { resolvedTheme, setTheme } = useTheme();
  const atalho = useAtalho();
  const noEditor = e.tela === "editor";
  const temResultado = w.resultados.some((r) => r.status === "ok");
  const podeAplicar = !!w.arquivo && w.filtros.length > 0 && !w.aplicando && !w.erroSequencia;

  return (
    <header className="grid h-14 shrink-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b bg-sidebar px-2 md:grid-cols-[1fr_auto_1fr]">
      {/* esquerda: marca e menus */}
      <div className="flex min-w-0 items-center gap-1">
        <button type="button" onClick={() => e.setTela("inicio")} className="rounded-md px-1.5 py-1 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50" aria-label="Ir para o início">
          <Logo />
        </button>
        <Separator orientation="vertical" className="mx-1 hidden h-5 md:block" />
        <nav aria-label="Menu principal" className="hidden items-center md:flex">
          <Menu rotulo="Arquivo">
            <DropdownMenuItem onClick={e.abrirArquivo} disabled={w.carregandoImagem}>
              <FolderOpen /> Abrir imagem…
              <DropdownMenuShortcut>{atalho("O")}</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => void e.usarExemplo()} disabled={w.carregandoImagem}>
              <ImagePlus /> Abrir imagem de exemplo
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => e.setGaleriaTestes(true)} disabled={w.carregandoImagem}>
              <FlaskConical /> Imagens de teste…
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={w.removerImagem} disabled={!w.arquivo}>
              <X /> Fechar imagem
            </DropdownMenuItem>
          </Menu>

          <Menu rotulo="Filtros">
            <DropdownMenuItem onClick={e.aplicar} disabled={!podeAplicar}>
              <Play /> Aplicar filtros
              <DropdownMenuShortcut>{atalho("↵")}</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>Como aplicar</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={w.modoAplicacao} onValueChange={(v) => w.setModoAplicacao(v as ModoAplicacao)}>
                <DropdownMenuRadioItem value="separado">Separados (cada um na original)</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="sequencia">Em sequência (um após o outro)</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={w.limparFiltros} disabled={!w.filtros.length}>
              <X /> Remover todos os filtros
            </DropdownMenuItem>
          </Menu>

          <Menu rotulo="Exibir">
            <DropdownMenuCheckboxItem checked={!e.bibliotecaRecolhida} onCheckedChange={e.alternarBiblioteca}>
              Biblioteca de filtros
              <DropdownMenuShortcut>{atalho("B")}</DropdownMenuShortcut>
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>Resultado no centro</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={e.modo} onValueChange={(v) => e.setModo(v as ModoVisualizacao)}>
                <DropdownMenuRadioItem value="comparar">Comparar (deslizar)</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="lado">Lado a lado</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="resultado">Só o resultado</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>Tema</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={resolvedTheme ?? "light"} onValueChange={(v) => setTheme(v as string)}>
                <DropdownMenuRadioItem value="light">Claro</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="dark">Escuro</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </Menu>

          <Menu rotulo="Ajuda">
            <DropdownMenuItem onClick={() => e.setTela("inicio")}>
              <BookOpen /> Guia de filtros
            </DropdownMenuItem>
          </Menu>
        </nav>
      </div>

      {/* centro: abas */}
      <div className="flex min-w-0 justify-center">
        <Abas />
      </div>

      {/* direita: ações da tela atual */}
      <div className="flex items-center justify-end gap-1">
        {noEditor ? (
          <>
            {/* em telas estreitas os painéis laterais viram gavetas */}
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => e.setPainel("biblioteca")} aria-label="Biblioteca de filtros">
              <Library />
            </Button>
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => e.setPainel("inspetor")} aria-label="Filtros e parâmetros">
              <SlidersHorizontal />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="outline" className="hidden sm:inline-flex" disabled={!temResultado} />}>
                <Download /> Exportar <ChevronDown className="size-3 opacity-60" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <ItensExportar />
              </DropdownMenuContent>
            </DropdownMenu>
            <Button onClick={e.aplicar} disabled={!podeAplicar} title={!w.arquivo ? "Abra uma imagem" : !w.filtros.length ? "Adicione um filtro" : undefined}>
              {w.aplicando ? <Loader2 className="animate-spin" /> : <Play />}
              Aplicar
              {w.filtros.length > 0 && <span className="rounded bg-primary-foreground/20 px-1 text-xs tabular-nums">{w.filtros.length}</span>}
              <Kbd className="hidden bg-primary-foreground/15 text-primary-foreground xl:inline-flex">{atalho("↵")}</Kbd>
            </Button>
          </>
        ) : (
          <Button onClick={e.abrirArquivo} disabled={w.carregandoImagem}>
            <FolderOpen /> <span className="hidden sm:inline">Abrir imagem</span>
          </Button>
        )}
        <Separator orientation="vertical" className="mx-1 h-5" />
        <ThemeToggle />
      </div>
    </header>
  );
}
