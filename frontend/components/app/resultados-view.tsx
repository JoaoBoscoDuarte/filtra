"use client";

import { ArrowLeft, Columns2, Download, Loader2, PackageOpen, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/app/page-header";
import { ResultadoCard } from "@/components/app/resultado-card";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/link-button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { arquivosDe, baixar, nomeBase } from "@/lib/exportar";
import { useWorkspace } from "@/lib/workspace";

export function ResultadosView() {
  const { arquivo, previewUrl, info, resultados, aplicando, selecionados, alternarSelecao, selecionarTodos } = useWorkspace();

  if (!arquivo || !info || !previewUrl || !resultados.length) {
    return (
      <>
        <PageHeader titulo="Resultados" />
        <div className="grid flex-1 place-items-center p-8">
          <div className="max-w-sm text-center">
            <Columns2 className="mx-auto size-10 text-muted-foreground" />
            <h2 className="mt-4 font-semibold">Nada para comparar ainda</h2>
            <p className="mt-1 text-sm text-muted-foreground">Importe uma imagem, escolha os filtros e clique em Aplicar.</p>
            <LinkButton href={arquivo ? "/app/filtros" : "/app/imagem"} className="mt-5">
              {arquivo ? "Escolher filtros" : "Importar imagem"}
            </LinkButton>
          </div>
        </div>
      </>
    );
  }

  const base = nomeBase(arquivo);
  const prontos = resultados.filter((r) => r.status === "ok");
  const concluidos = resultados.filter((r) => r.status !== "carregando").length;
  const todosMarcados = prontos.length > 0 && selecionados.size === prontos.length;

  const exportar = (lista: typeof resultados) => {
    const arquivos = lista.flatMap((r) => arquivosDe(r, resultados.indexOf(r), base));
    if (!arquivos.length) return;
    const nome = baixar(arquivos, `${base}_resultados`);
    toast.success(`Baixado: ${nome} (${arquivos.length} ${arquivos.length > 1 ? "imagens" : "imagem"})`);
  };

  return (
    <>
      <PageHeader
        titulo="Resultados"
        descricao={aplicando ? `Processando… ${concluidos} de ${resultados.length}` : `Passo 3 de 3 · ${prontos.length} de ${resultados.length} resultado${resultados.length > 1 ? "s" : ""} · cada um comparado com a original`}
        acoes={
          <LinkButton href="/app/filtros" variant="outline" size="sm">
            <SlidersHorizontal className="size-4" /> <span className="hidden sm:inline">Ajustar filtros</span>
          </LinkButton>
        }
      />
      {aplicando && <Progress value={(concluidos / resultados.length) * 100} className="h-0.5 rounded-none" aria-label="Progresso do processamento" />}

      <div className="mx-auto w-full max-w-6xl flex-1 space-y-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-2.5">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm">
            <Checkbox checked={todosMarcados} indeterminate={selecionados.size > 0 && !todosMarcados} onCheckedChange={(c) => selecionarTodos(Boolean(c))} disabled={!prontos.length} aria-label="Selecionar todos os resultados" />
            {selecionados.size ? `${selecionados.size} selecionado${selecionados.size > 1 ? "s" : ""}` : "Selecionar todos"}
          </label>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" disabled={!selecionados.size} onClick={() => exportar(resultados.filter((r) => selecionados.has(r.uid)))}>
              <Download className="size-4" /> Baixar selecionados{selecionados.size ? ` (${selecionados.size})` : ""}
            </Button>
            <Button size="sm" variant="outline" disabled={!prontos.length || aplicando} onClick={() => exportar(prontos)}>
              {aplicando ? <Loader2 className="size-4 animate-spin" /> : <PackageOpen className="size-4" />} Baixar tudo (.zip)
            </Button>
          </div>
        </div>

        {resultados.map((r, i) => (
          <ResultadoCard key={r.uid} indice={i} resultado={r} originalUrl={previewUrl} info={info} base={base} selecionado={selecionados.has(r.uid)} onSelecionar={() => alternarSelecao(r.uid)} />
        ))}

        <div className="pb-6 pt-2 text-center">
          <LinkButton href="/app/filtros" variant="ghost">
            <ArrowLeft className="size-4" /> Voltar aos filtros
          </LinkButton>
        </div>
      </div>
    </>
  );
}
