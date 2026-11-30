"use client";

import { ChevronDown, Copy, Info, Layers, Loader2, Play, Trash2 } from "lucide-react";
import { useState } from "react";

import { ParamsForm } from "@/components/editor/params-form";
import { useEditor } from "@/components/editor/editor-context";
import { RoteiroTeste } from "@/components/testes/roteiro-teste";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { useAtalho } from "@/lib/atalho";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/lib/workspace";

/** Painel direito: a pilha de filtros escolhidos, cada um com seus parâmetros, e o botão Aplicar. */
export function Inspetor() {
  const w = useWorkspace();
  const { aplicar, explicar, setTela } = useEditor();
  const atalho = useAtalho();
  const [fechados, setFechados] = useState<Set<string>>(new Set());

  const alternar = (uid: string) =>
    setFechados((s) => {
      const n = new Set(s);
      if (!n.delete(uid)) n.add(uid);
      return n;
    });

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
        <h2 className="text-base font-semibold">Pilha de filtros</h2>
        <span className="mr-auto text-xs text-muted-foreground tabular-nums">{w.filtros.length}</span>
        {w.filtros.length > 0 && (
          <Button variant="ghost" size="xs" onClick={w.limparFiltros}>Limpar</Button>
        )}
      </div>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2.5">
        <RoteiroTeste />
        {w.filtros.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-4 py-10 text-center text-xs text-muted-foreground">
            <Layers className="size-8" />
            <p>Nenhum filtro.<br />Escolha na biblioteca para adicionar.</p>
            <Button variant="link" size="xs" onClick={() => setTela("inicio")}>Não sabe qual usar? Veja o guia</Button>
          </div>
        )}
        {w.filtros.map((f, i) => {
          const p = w.processos?.find((x) => x.id === f.processoId);
          if (!p) return null;
          const aberto = !fechados.has(f.uid);
          return (
            <section key={f.uid} aria-label={`${i + 1}. ${p.nome}`} className="rounded-md border bg-background">
              <div className="flex items-center gap-1 p-1.5">
                <button
                  type="button"
                  onClick={() => alternar(f.uid)}
                  aria-expanded={aberto}
                  className="flex min-w-0 flex-1 items-center gap-1.5 rounded px-1 py-0.5 text-left text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  <ChevronDown className={cn("size-3.5 shrink-0 text-muted-foreground transition-transform", !aberto && "-rotate-90")} />
                  <span className="text-muted-foreground tabular-nums">{i + 1}</span>
                  <span className="truncate">{p.nome}</span>
                </button>
                <Button variant="ghost" size="icon-sm" onClick={() => explicar(p.id)} aria-label={`O que faz ${p.nome}?`} title="O que este filtro faz?">
                  <Info />
                </Button>
                <Button variant="ghost" size="icon-sm" onClick={() => w.duplicarFiltro(f.uid)} aria-label={`Duplicar ${p.nome}`} title="Duplicar com os mesmos parâmetros">
                  <Copy />
                </Button>
                <Button variant="ghost" size="icon-sm" onClick={() => w.removerFiltro(f.uid)} aria-label={`Remover ${p.nome}`} title="Remover">
                  <Trash2 />
                </Button>
              </div>
              {aberto && (
                <div className="border-t px-3.5 py-4">
                  <ParamsForm idBase={f.uid} esquema={p.parametros.properties ?? {}} valores={f.params} onChange={(k, v) => w.alterarParam(f.uid, k, v)} />
                </div>
              )}
            </section>
          );
        })}
      </div>

      <div className="shrink-0 border-t p-2">
        <Button size="lg" className="w-full" disabled={!w.arquivo || !w.filtros.length || w.aplicando} onClick={aplicar}>
          {w.aplicando ? <Loader2 className="animate-spin" /> : <Play />}
          {w.filtros.length > 1 ? `Aplicar ${w.filtros.length} filtros` : "Aplicar"}
          <Kbd className="ml-auto bg-primary-foreground/15 text-primary-foreground">{atalho("↵")}</Kbd>
        </Button>
        <p className="mt-1.5 text-center text-xs text-muted-foreground">
          {w.arquivo ? "Cada filtro é aplicado à imagem original." : "Abra uma imagem para aplicar."}
        </p>
      </div>
    </div>
  );
}
