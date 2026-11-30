"use client";

import { AlertCircle, Download, Loader2, PackageOpen } from "lucide-react";
import type { ReactNode } from "react";

import { useEditor } from "@/components/editor/editor-context";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Kbd } from "@/components/ui/kbd";
import { useAtalho } from "@/lib/atalho";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/lib/workspace";

const fmtMs = (ms?: number) => (ms === undefined ? "" : ms < 10 ? `${ms.toFixed(1)} ms` : `${Math.round(ms)} ms`);

function Miniatura({ ativo, onClick, rotulo, legenda, children }: { ativo: boolean; onClick: () => void; rotulo: string; legenda?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={ativo ? "true" : undefined}
      className={cn(
        "flex w-36 shrink-0 flex-col gap-1 rounded-lg p-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        ativo ? "bg-primary/20 ring-1 ring-destaque" : "hover:bg-muted",
      )}
    >
      <div className="relative h-24 w-full overflow-hidden rounded-md bg-muted">{children}</div>
      <span className="truncate text-xs font-medium">{rotulo}</span>
      <span className="-mt-1 h-3.5 truncate text-xs text-muted-foreground tabular-nums">{legenda}</span>
    </button>
  );
}

/** Faixa inferior: original + um quadro por resultado, seleção e exportação em lote. */
export function FaixaResultados() {
  const w = useWorkspace();
  const e = useEditor();
  const atalho = useAtalho();
  const prontos = w.resultados.filter((r) => r.status === "ok");
  const selecionados = prontos.filter((r) => w.selecionados.has(r.uid));
  const todos = prontos.length > 0 && selecionados.length === prontos.length;
  const concluidos = w.resultados.filter((r) => r.status !== "carregando").length;

  return (
    <section aria-label="Resultados" className="flex h-52 shrink-0 flex-col border-t bg-background">
      <div className="flex h-10 shrink-0 items-center gap-3 border-b px-3">
        <h2 className="text-sm font-semibold">
          Resultados {w.resultados.length > 0 && <span className="tabular-nums">({w.resultados.length})</span>}
        </h2>
        {prontos.length > 0 && (
          <label className="flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
            <Checkbox
              checked={todos}
              indeterminate={selecionados.length > 0 && !todos}
              onCheckedChange={(c) => w.selecionarTodos(Boolean(c))}
              aria-label="Selecionar todos os resultados"
            />
            {selecionados.length ? `${selecionados.length} selecionado${selecionados.length > 1 ? "s" : ""}` : "Selecionar todos"}
          </label>
        )}
        <div className="ml-auto flex items-center gap-1">
          {w.aplicando && (
            <span className="mr-2 flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
              <Loader2 className="size-3 animate-spin" /> {concluidos}/{w.resultados.length}
            </span>
          )}
          <Button size="sm" variant="ghost" disabled={!selecionados.length} onClick={() => e.exportar(selecionados)}>
            <Download /> Baixar selecionados
          </Button>
          <Button size="sm" variant="ghost" disabled={!prontos.length || w.aplicando} onClick={() => e.exportar(prontos)}>
            <PackageOpen /> Baixar todos
          </Button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 items-start gap-1.5 overflow-x-auto p-2">
        <Miniatura ativo={e.foco === -1} onClick={() => e.focar(-1)} rotulo="Original" legenda={w.info ? `${w.info.largura}×${w.info.altura}` : undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {w.previewUrl && <img src={w.previewUrl} alt="" className="size-full object-contain" />}
        </Miniatura>

        {w.resultados.length > 0 && <div className="mx-1 h-32 w-px shrink-0 self-center bg-border" />}

        {w.resultados.map((r, i) => (
          <div key={r.uid} className="relative flex items-start">
            {r.cadeia && i > 0 && <span className="mt-10 -mr-0.5 px-0.5 text-sm text-muted-foreground" aria-hidden>→</span>}
            <Miniatura
              ativo={e.foco === i}
              onClick={() => e.focar(i)}
              rotulo={`${r.cadeia ? `Passo ${i + 1}` : i + 1} · ${r.titulo}`}
              legenda={r.status === "ok" ? fmtMs(r.tempoMs) : r.status === "erro" ? "erro" : "processando…"}
            >
              {r.status === "ok" && r.imagens[0] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.imagens[0].url} alt="" className="size-full object-contain" />
              )}
              {r.status === "carregando" && <Loader2 className="absolute inset-0 m-auto size-4 animate-spin text-muted-foreground" />}
              {r.status === "erro" && <AlertCircle className="absolute inset-0 m-auto size-4 text-destructive" />}
              {r.status === "ok" && r.imagens.length > 1 && (
                <span className="absolute right-1 bottom-1 rounded bg-background/85 px-1 text-xs font-medium">{r.imagens.length} canais</span>
              )}
            </Miniatura>
            {r.status === "ok" && (
              <Checkbox
                checked={w.selecionados.has(r.uid)}
                onCheckedChange={() => w.alternarSelecao(r.uid)}
                aria-label={`Selecionar resultado ${i + 1}`}
                className={cn("absolute top-2 bg-background", r.cadeia && i > 0 ? "left-6" : "left-2")}
              />
            )}
          </div>
        ))}

        {!w.resultados.length && (
          <p className="self-center px-3 text-xs text-muted-foreground">
            Adicione filtros e clique em Aplicar (<Kbd>{atalho("↵")}</Kbd>). Os resultados aparecem aqui.
          </p>
        )}
      </div>
    </section>
  );
}
