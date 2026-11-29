"use client";

import { ArrowRight, ImagePlus, Loader2, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type DragEvent } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/link-button";
import { useWorkspace } from "@/lib/workspace";
import { cn } from "@/lib/utils";

const tamanho = (b: number) => (b < 1024 * 1024 ? `${(b / 1024).toFixed(0)} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

export function ImagemView() {
  const { arquivo, previewUrl, info, carregandoImagem, definirArquivo, removerImagem } = useWorkspace();
  const entrada = useRef<HTMLInputElement>(null);
  const [arrastando, setArrastando] = useState(false);

  const receber = (arquivos: FileList | null) => {
    const f = arquivos?.[0];
    if (f) void definirArquivo(f);
    if (entrada.current) entrada.current.value = ""; // permite escolher o mesmo arquivo de novo
  };

  const soltar = (e: DragEvent) => {
    e.preventDefault();
    setArrastando(false);
    if (e.dataTransfer.files.length > 1) toast.info("Use uma imagem por vez. Usando a primeira.");
    receber(e.dataTransfer.files);
  };

  const usarExemplo = async () => {
    try {
      const blob = await (await fetch("/exemplos/original.png")).blob();
      await definirArquivo(new File([blob], "exemplo-astronauta.png", { type: "image/png" }));
    } catch {
      toast.error("Não foi possível carregar a imagem de exemplo.");
    }
  };

  return (
    <>
      <PageHeader titulo="Imagem" descricao="Passo 1 de 3 · escolha a imagem a ser processada" />
      <input ref={entrada} type="file" accept=".png,image/png" className="sr-only" tabIndex={-1} onChange={(e) => receber(e.target.files)} aria-label="Escolher arquivo PNG" />

      <div className="mx-auto w-full max-w-4xl flex-1 p-4 sm:p-8">
        <AnimatePresence mode="wait">
          {!arquivo ? (
            <motion.div key="vazio" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
              <div
                role="button"
                tabIndex={0}
                aria-busy={carregandoImagem}
                aria-label="Área para soltar ou escolher uma imagem PNG"
                onClick={() => !carregandoImagem && entrada.current?.click()}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), entrada.current?.click())}
                onDragOver={(e) => (e.preventDefault(), setArrastando(true))}
                onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setArrastando(false)}
                onDrop={soltar}
                className={cn(
                  "group flex min-h-[22rem] cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-8 text-center transition-colors outline-none focus-visible:ring-4 focus-visible:ring-ring/40",
                  arrastando ? "border-primary bg-primary/10" : "hover:border-primary/60 hover:bg-muted/50",
                )}
              >
                <motion.div animate={arrastando ? { scale: 1.15, y: -4 } : { scale: 1, y: 0 }} className="grid size-16 place-items-center rounded-2xl bg-primary/10 text-primary">
                  {carregandoImagem ? <Loader2 className="size-7 animate-spin" /> : <UploadCloud className="size-7" />}
                </motion.div>
                <div>
                  <p className="text-lg font-medium">{arrastando ? "Solte para importar" : carregandoImagem ? "Lendo a imagem…" : "Arraste uma imagem PNG até aqui"}</p>
                  <p className="mt-1 text-sm text-muted-foreground">ou clique para escolher um arquivo</p>
                </div>
                <p className="text-xs text-muted-foreground">Cinza 8 bits ou RGB 24 bits · até 20 MB</p>
              </div>
              <div className="mt-4 text-center">
                <Button variant="ghost" onClick={usarExemplo} disabled={carregandoImagem}>
                  <ImagePlus className="size-4" /> Testar com uma imagem de exemplo
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div key="cheio" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="overflow-hidden rounded-2xl border bg-[repeating-conic-gradient(var(--muted)_0%_25%,transparent_0%_50%)] bg-[length:20px_20px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previewUrl!} alt="Imagem carregada" className="mx-auto max-h-[28rem] w-auto object-contain" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="truncate font-medium" title={arquivo.name}>{arquivo.name}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                    <Badge>{info?.tipo === "cinza" ? "Cinza · 8 bits" : "RGB · 24 bits"}</Badge>
                    <span>{info?.largura} × {info?.altura} px</span>
                    <span>· {tamanho(arquivo.size)}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => entrada.current?.click()} disabled={carregandoImagem}>
                    <RefreshCw className="size-4" /> Trocar
                  </Button>
                  <Button variant="outline" onClick={removerImagem}>
                    <Trash2 className="size-4" /> Remover
                  </Button>
                  <LinkButton href="/app/filtros">
                    Escolher filtros <ArrowRight className="size-4" />
                  </LinkButton>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
