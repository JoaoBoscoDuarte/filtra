"use client";

import { AlertCircle, ArrowLeft, Copy, ImageUp, Loader2, Play, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";

import { PageHeader } from "@/components/app/page-header";
import { ParamsForm } from "@/components/app/params-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProcessoInfo } from "@/lib/api";
import { useWorkspace } from "@/lib/workspace";

export function FiltrosView() {
  const router = useRouter();
  const w = useWorkspace();
  const { info, processos, filtros } = w;

  const grupos = useMemo(() => {
    const m = new Map<string, ProcessoInfo[]>();
    for (const p of processos ?? []) m.set(p.grupo, [...(m.get(p.grupo) ?? []), p]);
    return [...m.entries()];
  }, [processos]);

  if (!w.arquivo || !info) {
    return (
      <>
        <PageHeader titulo="Filtros" />
        <div className="grid flex-1 place-items-center p-8">
          <div className="max-w-sm text-center">
            <ImageUp className="mx-auto size-10 text-muted-foreground" />
            <h2 className="mt-4 font-semibold">Primeiro, uma imagem</h2>
            <p className="mt-1 text-sm text-muted-foreground">Os filtros disponíveis dependem do tipo da imagem (cinza ou RGB).</p>
            <Button className="mt-5" render={<Link href="/app/imagem" />} nativeButton={false}>
              Importar imagem
            </Button>
          </div>
        </div>
      </>
    );
  }

  const aplicar = () => {
    void w.aplicar();
    router.push("/app/resultados");
  };

  return (
    <>
      <PageHeader
        titulo="Filtros"
        descricao={`Passo 2 de 3 · imagem ${info.tipo === "cinza" ? "cinza" : "RGB"} · adicione um ou mais filtros`}
        acoes={
          <Button variant="outline" size="sm" render={<Link href="/app/imagem" />} nativeButton={false}>
            <ArrowLeft className="size-4" /> Imagem
          </Button>
        }
      />

      <div className="mx-auto grid w-full max-w-6xl flex-1 gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        {/* catálogo */}
        <section aria-label="Filtros disponíveis" className="space-y-6">
          {w.erroProcessos ? (
            <div className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
              <div>
                <p className="font-medium">Não foi possível carregar os filtros</p>
                <p className="text-muted-foreground">{w.erroProcessos}</p>
                <Button size="sm" variant="outline" className="mt-3" onClick={w.recarregarProcessos}>Tentar de novo</Button>
              </div>
            </div>
          ) : !processos ? (
            <div className="space-y-3">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
          ) : (
            grupos.map(([grupo, lista]) => (
              <div key={grupo}>
                <h2 className="mb-3 text-sm font-medium tracking-wide text-muted-foreground uppercase">{grupo}</h2>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {lista.map((p) => {
                    const serve = p.tipos.includes(info.tipo);
                    const qtd = filtros.filter((f) => f.processoId === p.id).length;
                    return (
                      <li key={p.id} className={`flex flex-col justify-between gap-3 rounded-xl border bg-card p-4 transition-colors ${serve ? "hover:border-primary/50" : "opacity-60"}`}>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-medium">{p.nome}</h3>
                            {qtd > 0 && <Badge variant="secondary">{qtd} adicionado{qtd > 1 ? "s" : ""}</Badge>}
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">{p.descricao}</p>
                          {!serve && <p className="mt-2 text-xs font-medium text-destructive">Só funciona com imagens {p.tipos.join(" / ") === "rgb" ? "coloridas (RGB)" : "cinza"}.</p>}
                        </div>
                        <Button size="sm" variant="outline" className="self-start" disabled={!serve} onClick={() => w.adicionarFiltro(p.id)} aria-label={`Adicionar ${p.nome}`}>
                          <Plus className="size-4" /> Adicionar
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </section>

        {/* filtros escolhidos */}
        <aside aria-label="Filtros escolhidos" className="lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-2xl border bg-card">
            <div className="flex items-center justify-between border-b px-4 py-3">
              <h2 className="font-semibold">Filtros escolhidos <span className="text-muted-foreground">({filtros.length})</span></h2>
              {filtros.length > 0 && (
                <Button variant="ghost" size="sm" onClick={w.limparFiltros}>Limpar</Button>
              )}
            </div>

            <div className="max-h-[calc(100vh-17rem)] space-y-3 overflow-y-auto p-3">
              {filtros.length === 0 && (
                <p className="px-2 py-8 text-center text-sm text-muted-foreground">Nenhum filtro ainda. Adicione pela lista ao lado.</p>
              )}
              <AnimatePresence initial={false}>
                {filtros.map((f, i) => {
                  const p = processos?.find((x) => x.id === f.processoId);
                  if (!p) return null;
                  return (
                    <motion.div
                      key={f.uid}
                      layout
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      className="rounded-xl border bg-background p-3"
                    >
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <h3 className="text-sm font-medium"><span className="text-muted-foreground">{i + 1}.</span> {p.nome}</h3>
                        <div className="flex gap-0.5">
                          <Button variant="ghost" size="icon-sm" onClick={() => w.duplicarFiltro(f.uid)} aria-label={`Duplicar ${p.nome}`} title="Duplicar com os mesmos parâmetros">
                            <Copy className="size-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon-sm" onClick={() => w.removerFiltro(f.uid)} aria-label={`Remover ${p.nome}`} title="Remover">
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                      <ParamsForm idBase={f.uid} esquema={p.parametros.properties ?? {}} valores={f.params} onChange={(k, v) => w.alterarParam(f.uid, k, v)} />
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            <div className="border-t p-3">
              <Button className="h-10 w-full text-base" disabled={!filtros.length || w.aplicando} onClick={aplicar}>
                {w.aplicando ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4" />}
                {filtros.length ? `Aplicar ${filtros.length} filtro${filtros.length > 1 ? "s" : ""}` : "Aplicar"}
              </Button>
              <p className="mt-2 text-center text-xs text-muted-foreground">Cada filtro é aplicado à imagem original.</p>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
