"use client";

import { FlaskConical } from "lucide-react";
import { useState } from "react";

import { useEditor } from "@/components/editor/editor-context";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { categoriasTeste, imagensTeste, urlTeste } from "@/lib/imagens-teste";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/lib/workspace";

const xadrez = "bg-[repeating-conic-gradient(var(--muted)_0%_25%,transparent_0%_50%)] bg-[length:14px_14px]";

/** Diálogo com as imagens de teste; escolher uma abre no editor com o roteiro do que observar. */
export function GaleriaTestes() {
  const { processos } = useWorkspace();
  const { galeriaTestes, setGaleriaTestes, abrirTeste } = useEditor();
  const [abrindo, setAbrindo] = useState<string | null>(null);
  const nome = (id: string) => processos?.find((p) => p.id === id)?.nome ?? id;

  const escolher = async (id: string) => {
    setAbrindo(id);
    await abrirTeste(id);
    setAbrindo(null);
  };

  return (
    <Dialog open={galeriaTestes} onOpenChange={setGaleriaTestes}>
      <DialogContent className="max-h-[90dvh] gap-5 overflow-y-auto sm:max-w-5xl">
        <div className="space-y-1">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <FlaskConical className="size-5 text-destaque" /> Imagens de teste
          </DialogTitle>
          <DialogDescription>
            Imagens feitas para conferir se cada filtro funciona como a teoria diz. Ao abrir uma, o painel da direita mostra o resultado esperado para cada filtro.
          </DialogDescription>
        </div>

        {categoriasTeste.map((cat) => (
        <section key={cat.id} aria-label={cat.titulo} className="space-y-3">
          <div>
            <h3 className="font-semibold">{cat.titulo}</h3>
            <p className="text-sm text-muted-foreground">{cat.descricao}</p>
          </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {imagensTeste.filter((t) => t.categoria === cat.id).map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => void escolher(t.id)}
                disabled={!!abrindo}
                className={cn(
                  "group flex h-full w-full flex-col overflow-hidden rounded-xl border bg-card text-left outline-none transition-shadow hover:border-foreground/20 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60",
                  abrindo === t.id && "ring-2 ring-destaque",
                )}
              >
                <div className={cn("h-36 border-b p-3", xadrez)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={urlTeste(t.id)} alt="" className="size-full object-contain" />
                </div>
                <div className="flex flex-1 flex-col gap-1.5 p-4">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-medium">{t.nome}</span>
                    <Badge variant="outline" className="text-xs">{t.tipo === "cinza" ? "Cinza" : "RGB"}</Badge>
                  </span>
                  <span className="line-clamp-3 text-sm text-pretty text-muted-foreground">{t.descricao}</span>
                  <span className="mt-auto pt-2 text-xs text-muted-foreground">
                    Testa: {[...new Set(t.observar.map((o) => nome(o.processoId)))].join(", ")}
                  </span>
                  {t.credito && <span className="text-[0.7rem] text-muted-foreground/80">{t.credito}</span>}
                </div>
              </button>
            </li>
          ))}
        </ul>
        </section>
        ))}
      </DialogContent>
    </Dialog>
  );
}
