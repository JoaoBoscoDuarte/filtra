"use client";

import { AlertCircle, BookOpen, ChevronRight, Info, PanelLeftClose, PanelLeftOpen, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";

import { useEditor } from "@/components/editor/editor-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ProcessoInfo } from "@/lib/api";
import { useAtalho } from "@/lib/atalho";
import { explicacoes, miniaturaDe } from "@/lib/explicacoes";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/lib/workspace";

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function Miniatura({ processo, className }: { processo: ProcessoInfo; className?: string }) {
  const url = miniaturaDe(processo.id);
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="" className={cn("shrink-0 rounded-md object-cover ring-1 ring-border", className)} />
  ) : (
    <span className={cn("grid shrink-0 place-items-center rounded-md bg-muted text-muted-foreground ring-1 ring-border", className)}>
      <SlidersHorizontal className="size-3.5" />
    </span>
  );
}

function useProcessosCompativeis() {
  const { info } = useWorkspace();
  return (p: ProcessoInfo) => !info || p.tipos.includes(info.tipo);
}

function Item({ processo }: { processo: ProcessoInfo }) {
  const { filtros, adicionarFiltro } = useWorkspace();
  const { explicar } = useEditor();
  const serve = useProcessosCompativeis()(processo);
  const qtd = filtros.filter((f) => f.processoId === processo.id).length;
  const motivo = `Só para imagens ${processo.tipos.includes("rgb") ? "RGB" : "cinza"}`;

  return (
    <li className="group/item relative">
      <button
        type="button"
        disabled={!serve}
        onClick={() => adicionarFiltro(processo.id)}
        aria-label={`Adicionar ${processo.nome}`}
        className="flex w-full items-center gap-3 rounded-lg p-2 pr-10 text-left outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed"
      >
        <span className="relative">
          <Miniatura processo={processo} className={cn("size-11", !serve && "opacity-40 grayscale")} />
          {serve && (
            <span className="absolute inset-0 grid place-items-center rounded-md bg-primary/85 text-primary-foreground opacity-0 transition-opacity group-hover/item:opacity-100">
              <Plus className="size-4" />
            </span>
          )}
        </span>
        <span className={cn("min-w-0 flex-1", !serve && "opacity-50")}>
          <span className="flex items-center gap-1.5">
            <span className="truncate text-sm font-medium">{processo.nome}</span>
            {qtd > 0 && (
              <span className="rounded bg-primary/15 px-1 text-xs font-semibold text-destaque tabular-nums" title={`${qtd} na pilha`}>
                {qtd}
              </span>
            )}
          </span>
          <span className="block truncate text-xs text-muted-foreground">{serve ? (explicacoes[processo.id]?.resumo ?? processo.descricao) : motivo}</span>
        </span>
      </button>
      <button
        type="button"
        onClick={() => explicar(processo.id)}
        aria-label={`O que faz ${processo.nome}?`}
        title="O que este filtro faz?"
        className="absolute top-1/2 right-1.5 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground opacity-0 outline-none group-hover/item:opacity-100 hover:bg-background hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/50 pointer-coarse:opacity-100"
      >
        <Info className="size-4" />
      </button>
    </li>
  );
}

function Grupo({ nome, lista, forcarAberto }: { nome: string; lista: ProcessoInfo[]; forcarAberto: boolean }) {
  const [aberto, setAberto] = useState(true);
  const visivel = aberto || forcarAberto;
  return (
    <section aria-label={nome}>
      <button
        type="button"
        onClick={() => setAberto((a) => !a)}
        aria-expanded={visivel}
        className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <ChevronRight className={cn("size-3.5 shrink-0 transition-transform", visivel && "rotate-90")} />
        <span className="truncate">{nome}</span>
        <span className="ml-auto tabular-nums">{lista.length}</span>
      </button>
      {visivel && (
        <ul className="mt-0.5 space-y-px">
          {lista.map((p) => <Item key={p.id} processo={p} />)}
        </ul>
      )}
    </section>
  );
}

/** Painel esquerdo: todos os processos da API, agrupados, com busca. Clicar adiciona à pilha. */
export function Biblioteca({ recolhivel = false }: { recolhivel?: boolean }) {
  const { processos, erroProcessos, recarregarProcessos } = useWorkspace();
  const { alternarBiblioteca, setTela } = useEditor();
  const atalho = useAtalho();
  const [busca, setBusca] = useState("");
  const termo = semAcento(busca.trim());

  const grupos = useMemo(() => {
    const m = new Map<string, ProcessoInfo[]>();
    for (const p of processos ?? []) {
      if (termo && !semAcento(`${p.nome} ${p.descricao} ${p.grupo} ${explicacoes[p.id]?.resumo ?? ""}`).includes(termo)) continue;
      m.set(p.grupo, [...(m.get(p.grupo) ?? []), p]);
    }
    return [...m.entries()];
  }, [processos, termo]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-12 shrink-0 items-center gap-2 px-3">
        <h2 className="text-base font-semibold">Biblioteca</h2>
        {processos && <span className="text-xs text-muted-foreground tabular-nums">{processos.length}</span>}
        {recolhivel && (
          <Button variant="ghost" size="icon-xs" className="ml-auto text-muted-foreground" onClick={alternarBiblioteca} aria-label="Recolher biblioteca" title={`Recolher (${atalho("B")})`}>
            <PanelLeftClose />
          </Button>
        )}
      </div>

      <div className="px-2 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setBusca("")}
            placeholder="Buscar filtro…"
            aria-label="Buscar filtro"
            className="h-9 bg-background pr-7 pl-8 text-sm"
          />
          {busca && (
            <button type="button" onClick={() => setBusca("")} aria-label="Limpar busca" className="absolute top-1/2 right-1.5 grid size-5 -translate-y-1/2 place-items-center rounded text-muted-foreground hover:text-foreground">
              <X className="size-3" />
            </button>
          )}
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-2 pb-2">
        {erroProcessos ? (
          <div role="alert" className="space-y-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-xs">
            <p className="flex items-center gap-1.5 font-medium">
              <AlertCircle className="size-3.5 text-destructive" /> Filtros indisponíveis
            </p>
            <p className="text-muted-foreground">{erroProcessos}</p>
            <Button size="xs" variant="outline" onClick={recarregarProcessos}>Tentar de novo</Button>
          </div>
        ) : !processos ? (
          <div className="space-y-1.5">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="flex items-center gap-2.5 p-1.5">
                <Skeleton className="size-11 rounded-md" />
                <div className="flex-1 space-y-1.5"><Skeleton className="h-3 w-2/3" /><Skeleton className="h-2.5 w-full" /></div>
              </div>
            ))}
          </div>
        ) : !grupos.length ? (
          <p className="px-3 py-8 text-center text-xs text-muted-foreground">Nenhum filtro para “{busca}”.</p>
        ) : (
          grupos.map(([grupo, lista]) => <Grupo key={grupo} nome={grupo} lista={lista} forcarAberto={!!termo} />)
        )}
      </div>

      <div className="shrink-0 border-t p-2">
        <Button variant="ghost" size="sm" className="w-full justify-start text-muted-foreground" onClick={() => setTela("inicio")}>
          <BookOpen /> Guia de filtros
        </Button>
      </div>
    </div>
  );
}

/** Biblioteca recolhida: trilho estreito com a miniatura de cada filtro. */
export function TrilhoBiblioteca() {
  const { processos, adicionarFiltro } = useWorkspace();
  const { alternarBiblioteca } = useEditor();
  const atalho = useAtalho();
  const serve = useProcessosCompativeis();

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center gap-1 py-2">
      <Button variant="ghost" size="icon-sm" className="text-muted-foreground" onClick={alternarBiblioteca} aria-label="Mostrar biblioteca" title={`Mostrar biblioteca (${atalho("B")})`}>
        <PanelLeftOpen />
      </Button>
      <div className="my-1 h-px w-6 bg-border" />
      <ul className="flex min-h-0 flex-col items-center gap-1 overflow-y-auto">
        {processos?.map((p) => (
          <li key={p.id}>
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    disabled={!serve(p)}
                    onClick={() => adicionarFiltro(p.id)}
                    aria-label={`Adicionar ${p.nome}`}
                    className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-40 disabled:grayscale"
                  />
                }
              >
                <Miniatura processo={p} className="size-9 transition-transform hover:scale-105" />
              </TooltipTrigger>
              <TooltipContent side="right">Adicionar {p.nome}</TooltipContent>
            </Tooltip>
          </li>
        ))}
      </ul>
    </div>
  );
}
