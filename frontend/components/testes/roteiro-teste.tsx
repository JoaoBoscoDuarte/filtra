"use client";

import { ChevronDown, FlaskConical, Play } from "lucide-react";
import { useState } from "react";

import { useEditor } from "@/components/editor/editor-context";
import { Button } from "@/components/ui/button";
import { rotuloParamsTeste } from "@/lib/imagens-teste";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/lib/workspace";

/** Cartão no topo do inspetor quando uma imagem de teste está aberta: o resultado esperado de cada filtro. */
export function RoteiroTeste() {
  const w = useWorkspace();
  const { imagemTeste, setGaleriaTestes } = useEditor();
  const [aberto, setAberto] = useState(true);
  if (!imagemTeste || !w.arquivo) return null;

  const testar = (processoId: string, params?: Record<string, number | string>) => {
    w.adicionarFiltro(processoId, params);
  };

  return (
    <section aria-label="O que observar" className="rounded-lg border border-destaque/30 bg-primary/10">
      <button
        type="button"
        onClick={() => setAberto((a) => !a)}
        aria-expanded={aberto}
        className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <FlaskConical className="size-4 shrink-0 text-destaque" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">O que observar</span>
          <span className="block truncate text-xs text-muted-foreground">{imagemTeste.nome}</span>
        </span>
        <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", !aberto && "-rotate-90")} />
      </button>

      {aberto && (
        <div className="space-y-3 border-t border-destaque/20 px-3 py-3">
          <p className="text-xs text-pretty text-muted-foreground">
            {imagemTeste.descricao}
            {imagemTeste.credito && <span className="mt-1 block opacity-80">Foto: {imagemTeste.credito}.</span>}
          </p>
          <ul className="space-y-2.5">
            {imagemTeste.observar.map((o, i) => {
              const p = w.processos?.find((x) => x.id === o.processoId);
              const serve = !!p && !!w.info && p.tipos.includes(w.info.tipo);
              return (
                <li key={i} className="rounded-md border bg-background p-2.5">
                  <div className="flex items-center gap-2">
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">
                      {p?.nome ?? o.processoId}
                      {o.params && <span className="ml-1.5 font-mono text-xs font-normal text-muted-foreground">{rotuloParamsTeste(o.params)}</span>}
                    </span>
                    {serve && (
                      <Button size="xs" variant="outline" onClick={() => testar(o.processoId, o.params)} title="Adicionar à pilha com estes parâmetros">
                        <Play /> Testar
                      </Button>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-pretty text-muted-foreground">{o.esperado}</p>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-muted-foreground">
            Clique em Testar para adicionar o filtro e depois em Aplicar.{" "}
            <button type="button" onClick={() => setGaleriaTestes(true)} className="font-medium text-destaque underline-offset-2 hover:underline">
              Outra imagem de teste
            </button>
          </p>
        </div>
      )}
    </section>
  );
}
