"use client";

import { AlertTriangle, ArrowDown, ChevronDown, ChevronUp, Copy, Info, Layers, Loader2, Play, Trash2 } from "lucide-react";
import { useState } from "react";

import { ParamsForm } from "@/components/editor/params-form";
import { useEditor } from "@/components/editor/editor-context";
import { RoteiroTeste } from "@/components/testes/roteiro-teste";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { useAtalho } from "@/lib/atalho";
import { cn } from "@/lib/utils";
import { useWorkspace, type ModoAplicacao } from "@/lib/workspace";

const MODOS: { valor: ModoAplicacao; rotulo: string; dica: string }[] = [
  { valor: "separado", rotulo: "Separados", dica: "Cada filtro é aplicado à imagem original e gera um resultado independente." },
  { valor: "sequencia", rotulo: "Em sequência", dica: "Cada filtro recebe o resultado do anterior, como uma cadeia. A ordem importa." },
];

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

      <div className="shrink-0 border-b px-2.5 py-2">
        <div role="radiogroup" aria-label="Como aplicar os filtros" className="grid grid-cols-2 gap-0.5 rounded-lg bg-muted p-0.5">
          {MODOS.map((m) => (
            <button
              key={m.valor}
              type="button"
              role="radio"
              aria-checked={w.modoAplicacao === m.valor}
              title={m.dica}
              onClick={() => w.setModoAplicacao(m.valor)}
              className={cn(
                "rounded-md px-2 py-1 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                w.modoAplicacao === m.valor ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {m.rotulo}
            </button>
          ))}
        </div>
        <p className="mt-1.5 px-0.5 text-xs text-pretty text-muted-foreground">{MODOS.find((m) => m.valor === w.modoAplicacao)!.dica}</p>
      </div>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2.5">
        <RoteiroTeste />
        {w.erroSequencia && (
          <p role="alert" className="flex gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 px-2.5 py-2 text-xs text-pretty">
            <AlertTriangle className="mt-px size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
            {w.erroSequencia}
          </p>
        )}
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
          const sequencia = w.modoAplicacao === "sequencia";
          return (
            <div key={f.uid}>
            {sequencia && i > 0 && (
              <div className="flex items-center justify-center gap-1.5 py-0.5 text-xs text-muted-foreground" aria-hidden>
                <ArrowDown className="size-3.5" /> resultado do passo {i}
              </div>
            )}
            <section aria-label={`${sequencia ? "Passo" : "Filtro"} ${i + 1}: ${p.nome}`} className="rounded-md border bg-background">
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
                {sequencia && w.filtros.length > 1 && (
                  <span className="flex flex-col">
                    <button type="button" onClick={() => w.moverFiltro(f.uid, -1)} disabled={i === 0} aria-label={`Mover ${p.nome} para cima`} title="Mover para cima" className="grid h-3.5 w-6 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30">
                      <ChevronUp className="size-3.5" />
                    </button>
                    <button type="button" onClick={() => w.moverFiltro(f.uid, 1)} disabled={i === w.filtros.length - 1} aria-label={`Mover ${p.nome} para baixo`} title="Mover para baixo" className="grid h-3.5 w-6 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30">
                      <ChevronDown className="size-3.5" />
                    </button>
                  </span>
                )}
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
              {sequencia && p.saidas.length > 1 && i < w.filtros.length - 1 && (
                <p className="flex items-center gap-1.5 border-t bg-amber-500/10 px-3 py-1.5 text-xs">
                  <AlertTriangle className="size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                  Gera {p.saidas.length} imagens: mova para o último passo.
                </p>
              )}
              {aberto && (
                <div className="border-t px-3.5 py-4">
                  <ParamsForm idBase={f.uid} esquema={p.parametros.properties ?? {}} valores={f.params} onChange={(k, v) => w.alterarParam(f.uid, k, v)} />
                </div>
              )}
            </section>
            </div>
          );
        })}
      </div>

      <div className="shrink-0 border-t p-2">
        <Button size="lg" className="w-full" disabled={!w.arquivo || !w.filtros.length || w.aplicando || !!w.erroSequencia} onClick={aplicar}>
          {w.aplicando ? <Loader2 className="animate-spin" /> : <Play />}
          {w.filtros.length < 2 ? "Aplicar" : w.modoAplicacao === "sequencia" ? `Aplicar sequência (${w.filtros.length} passos)` : `Aplicar ${w.filtros.length} filtros`}
          <Kbd className="ml-auto bg-primary-foreground/15 text-primary-foreground">{atalho("↵")}</Kbd>
        </Button>
        <p className="mt-1.5 text-center text-xs text-muted-foreground">
          {!w.arquivo ? "Abra uma imagem para aplicar." : w.modoAplicacao === "sequencia" ? "Cada passo usa o resultado do anterior." : "Cada filtro é aplicado à imagem original."}
        </p>
      </div>
    </div>
  );
}
