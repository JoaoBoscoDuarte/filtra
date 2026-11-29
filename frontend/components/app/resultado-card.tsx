"use client";

import { AlertCircle, Download, Loader2, Share2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import type { InfoImagem } from "@/lib/api";
import { arquivosDe, baixar, compartilhar, limparNome } from "@/lib/exportar";
import { rotuloParams, type Resultado } from "@/lib/workspace";

type Props = {
  indice: number;
  resultado: Resultado;
  originalUrl: string;
  info: InfoImagem;
  base: string;
  selecionado: boolean;
  onSelecionar: () => void;
};

const fmtMs = (ms?: number) => (ms === undefined ? "—" : ms < 10 ? `${ms.toFixed(1)} ms` : `${Math.round(ms)} ms`);

export function ResultadoCard({ indice, resultado: r, originalUrl, info, base, selecionado, onSelecionar }: Props) {
  const [zoom, setZoom] = useState<{ url: string; titulo: string } | null>(null);
  const pronto = r.status === "ok";
  const nomeZip = `${base}_${String(indice + 1).padStart(2, "0")}_${r.processoId}`;
  const aspecto = { aspectRatio: `${info.largura} / ${info.altura}` };

  const aoBaixar = () => {
    const nome = baixar(arquivosDe(r, indice, base), nomeZip);
    toast.success(`Baixado: ${nome}`);
  };
  const aoCompartilhar = async () => {
    const res = await compartilhar(arquivosDe(r, indice, base), nomeZip);
    if (res === "copiado") toast.success("Imagem copiada para a área de transferência.");
    else if (res === "baixado") toast.info("Compartilhamento indisponível neste navegador. O arquivo foi baixado.");
    else if (res === "compartilhado") toast.success("Compartilhado.");
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(indice, 6) * 0.05 }}
      aria-label={`Resultado ${indice + 1}: ${r.titulo}`}
      className={`rounded-2xl border bg-card transition-shadow ${selecionado ? "ring-2 ring-primary/60" : ""}`}
    >
      <header className="flex flex-wrap items-center gap-3 border-b px-4 py-3">
        <Checkbox checked={selecionado} onCheckedChange={onSelecionar} disabled={!pronto} aria-label={`Selecionar resultado ${indice + 1}`} />
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">
            <span className="text-muted-foreground">{indice + 1}.</span> {r.titulo}
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {rotuloParams(r.params).map((p) => (
              <Badge key={p} variant="secondary" className="font-mono text-[11px]">{p}</Badge>
            ))}
            {pronto && (
              <span className="text-xs text-muted-foreground" title="Processamento no servidor · total até a imagem chegar">
                {fmtMs(r.tempoMs)} · total {fmtMs(r.totalMs)}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-1.5">
          <Button size="sm" variant="outline" disabled={!pronto} onClick={aoCompartilhar} aria-label={`Compartilhar resultado ${indice + 1}`}>
            <Share2 className="size-4" /> <span className="hidden sm:inline">Compartilhar</span>
          </Button>
          <Button size="sm" disabled={!pronto} onClick={aoBaixar} aria-label={`Baixar resultado ${indice + 1}`}>
            <Download className="size-4" /> <span className="hidden sm:inline">{r.imagens.length > 1 ? "Baixar .zip" : "Baixar PNG"}</span>
          </Button>
        </div>
      </header>

      <div className="grid gap-4 p-4 md:grid-cols-2">
        <figure>
          <figcaption className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">Original</figcaption>
          <button type="button" className="block w-full cursor-zoom-in overflow-hidden rounded-lg border bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none" onClick={() => setZoom({ url: originalUrl, titulo: "Original" })}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={originalUrl} alt="Imagem original" className="max-h-[26rem] w-full object-contain" style={aspecto} />
          </button>
        </figure>

        <figure>
          <figcaption className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">Resultado</figcaption>
          {r.status === "carregando" && (
            <div className="relative overflow-hidden rounded-lg" style={aspecto}>
              <Skeleton className="absolute inset-0" />
              <div className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">
                <span className="flex items-center gap-2"><Loader2 className="size-4 animate-spin" /> Processando…</span>
              </div>
            </div>
          )}
          {r.status === "erro" && (
            <div role="alert" className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm" style={aspecto}>
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
              <div>
                <p className="font-medium">Não foi possível aplicar o filtro</p>
                <p className="text-muted-foreground">{r.erro}</p>
              </div>
            </div>
          )}
          {pronto && (
            <div className={r.imagens.length > 1 ? "grid grid-cols-3 gap-2" : ""}>
              {r.imagens.map((im) => (
                <button
                  key={im.nome}
                  type="button"
                  className="relative block w-full cursor-zoom-in overflow-hidden rounded-lg border bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  onClick={() => setZoom({ url: im.url, titulo: `${r.titulo}${r.imagens.length > 1 ? ` · ${im.nome}` : ""}` })}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={im.url} alt={`${r.titulo}${r.imagens.length > 1 ? `, canal ${im.nome}` : ""}`} className="max-h-[26rem] w-full object-contain" style={aspecto} />
                  {r.imagens.length > 1 && (
                    <span className="absolute bottom-1.5 left-1.5 rounded bg-background/85 px-1.5 py-0.5 text-xs font-semibold backdrop-blur">{limparNome(im.nome)}</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </figure>
      </div>

      <Dialog open={!!zoom} onOpenChange={(o) => !o && setZoom(null)}>
        <DialogContent className="max-w-[min(92vw,70rem)] sm:max-w-[min(92vw,70rem)]">
          <DialogTitle>{zoom?.titulo}</DialogTitle>
          <DialogDescription className="sr-only">Imagem ampliada</DialogDescription>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {zoom && <img src={zoom.url} alt={zoom.titulo} className="max-h-[75vh] w-full object-contain" />}
        </DialogContent>
      </Dialog>
    </motion.article>
  );
}
