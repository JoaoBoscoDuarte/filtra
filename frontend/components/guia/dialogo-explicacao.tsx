"use client";

import { Plus } from "lucide-react";

import { useEditor } from "@/components/editor/editor-context";
import { ExplicacaoFiltro } from "@/components/guia/explicacao-filtro";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useWorkspace } from "@/lib/workspace";

/** Explicação de um filtro aberta de dentro do editor (botão ⓘ da biblioteca e do inspetor). */
export function DialogoExplicacao() {
  const w = useWorkspace();
  const { explicando, explicar } = useEditor();
  const processo = w.processos?.find((p) => p.id === explicando);
  const serve = !!processo && (!w.info || processo.tipos.includes(w.info.tipo));

  return (
    <Dialog open={!!processo} onOpenChange={(o) => !o && explicar(null)}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-4xl">
        <DialogTitle className="sr-only">{processo?.nome}</DialogTitle>
        <DialogDescription className="sr-only">Explicação do filtro</DialogDescription>
        {processo && (
          <ExplicacaoFiltro
            compacto
            processo={processo}
            acoes={
              <Button
                className="w-full"
                disabled={!serve}
                onClick={() => {
                  w.adicionarFiltro(processo.id);
                  explicar(null);
                }}
              >
                <Plus /> Adicionar à pilha
              </Button>
            }
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
