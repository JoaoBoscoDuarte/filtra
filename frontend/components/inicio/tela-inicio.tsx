"use client";

import { AlertCircle, ArrowLeft, ArrowRight, ChevronRight, FlaskConical, FolderOpen, ImagePlus, Play, Plus, Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState, type ComponentType, type ReactNode } from "react";
import { toast } from "sonner";

import { useEditor } from "@/components/editor/editor-context";
import { ExplicacaoFiltro, TiposBadges } from "@/components/guia/explicacao-filtro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProcessoInfo } from "@/lib/api";
import { useAtalho } from "@/lib/atalho";
import { entradaDe, explicacoes, urlExemplo } from "@/lib/explicacoes";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/lib/workspace";

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function Acao({ icone: Icone, titulo, descricao, atalho, onClick, disabled, children }: {
  icone: ComponentType<{ className?: string }>;
  titulo: string;
  descricao: string;
  atalho?: string;
  onClick: () => void;
  disabled?: boolean;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="group flex w-full items-center gap-3 rounded-lg p-2 text-left outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-50"
    >
      {children ?? (
        <span className="grid size-9 shrink-0 place-items-center rounded-md border bg-background text-destaque">
          <Icone className="size-4" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{titulo}</span>
        <span className="block truncate text-xs text-muted-foreground">{descricao}</span>
      </span>
      {atalho ? <Kbd>{atalho}</Kbd> : <ChevronRight className="size-4 text-muted-foreground opacity-0 group-hover:opacity-100" />}
    </button>
  );
}

function Titulo({ children }: { children: ReactNode }) {
  return <h2 className="mb-1.5 px-2 text-xs font-medium text-muted-foreground">{children}</h2>;
}

function PainelLateral() {
  const w = useWorkspace();
  const e = useEditor();
  const atalho = useAtalho();

  return (
    <aside className="flex shrink-0 flex-col gap-6 overflow-y-auto border-b bg-sidebar p-3 lg:w-80 lg:border-r lg:border-b-0">
      <div className="px-2 pt-2">
        <h1 className="text-xl font-semibold tracking-tight">Bem-vindo ao filtra</h1>
        <p className="mt-1 text-sm text-pretty text-muted-foreground">Aplique filtros de processamento digital de imagens e compare cada resultado com a original.</p>
      </div>

      <section>
        <Titulo>Começar</Titulo>
        <div className="space-y-0.5">
          {w.arquivo && w.previewUrl && (
            <Acao icone={ArrowRight} titulo="Continuar editando" descricao={w.arquivo.name} onClick={() => e.setTela("editor")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={w.previewUrl} alt="" className="size-9 shrink-0 rounded-md border object-cover" />
            </Acao>
          )}
          <button
            type="button"
            onClick={e.abrirArquivo}
            disabled={w.carregandoImagem}
            className="mb-1 flex w-full items-center gap-3 rounded-lg bg-primary p-2.5 text-left text-primary-foreground shadow-sm outline-none hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-md bg-primary-foreground/15">
              <FolderOpen className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium">Abrir imagem…</span>
              <span className="block truncate text-xs opacity-80">PNG, JPEG, WebP… em cinza ou RGB, até 20 MB</span>
            </span>
            <Kbd className="bg-primary-foreground/15 text-primary-foreground">{atalho("O")}</Kbd>
          </button>
          <Acao icone={ImagePlus} titulo="Abrir imagem de exemplo" descricao="Para testar sem ter um arquivo" onClick={() => void e.usarExemplo()} disabled={w.carregandoImagem} />
          <Acao icone={FlaskConical} titulo="Imagens de teste" descricao="Confira se cada filtro faz o esperado" onClick={() => e.setGaleriaTestes(true)} disabled={w.carregandoImagem} />
        </div>
      </section>

      <section>
        <Titulo>Como funciona</Titulo>
        <ol className="relative space-y-3 px-2 before:absolute before:top-3 before:bottom-3 before:left-[17px] before:w-px before:bg-border">
          {[
            ["Abra uma imagem", "Arraste uma imagem para a janela ou use o menu Arquivo."],
            ["Monte a pilha de filtros", "Escolha na biblioteca e ajuste os parâmetros de cada um."],
            ["Compare e exporte", "Cada filtro gera um resultado separado, comparado com a original."],
          ].map(([t, d], i) => (
            <li key={t} className="flex gap-3">
              <span className="relative grid size-5 shrink-0 place-items-center rounded-full border bg-sidebar text-xs font-semibold text-destaque tabular-nums">{i + 1}</span>
              <span className="text-sm">
                <span className="font-medium">{t}</span>
                <span className="block text-xs text-muted-foreground">{d}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="hidden lg:block">
        <Titulo>Atalhos</Titulo>
        <dl className="space-y-1.5 px-2 text-xs">
          {[
            [atalho("O"), "Abrir imagem"],
            [atalho("↵"), "Aplicar filtros"],
            ["← →", "Trocar o resultado em foco"],
          ].map(([k, d]) => (
            <div key={d} className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">{d}</dt>
              <dd><Kbd>{k}</Kbd></dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="mt-auto hidden px-2 text-xs text-muted-foreground lg:block">Introdução ao Processamento Digital de Imagens · UFPB</p>
    </aside>
  );
}

/** Miniatura do card: metade original, metade resultado do exemplo. */
function MiniaturaDividida({ processo }: { processo: ProcessoInfo }) {
  const ex = explicacoes[processo.id]?.exemplos[0];
  if (!ex) {
    return (
      <div className="grid h-full place-items-center bg-muted text-muted-foreground">
        <SlidersHorizontal className="size-5" />
      </div>
    );
  }
  return (
    <div className="relative h-full bg-muted">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={entradaDe(processo.id).url} alt="" className="absolute inset-0 size-full object-cover" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={urlExemplo(processo.id, ex.saida)} alt="" className="absolute inset-0 size-full object-cover [clip-path:inset(0_50%_0_0)] transition-[clip-path] duration-500 group-hover:[clip-path:inset(0_15%_0_0)]" />
      <div className="absolute inset-y-0 left-1/2 w-px bg-white/90 shadow transition-[left] duration-500 group-hover:left-[85%]" />
    </div>
  );
}

function Guia({ onAbrir }: { onAbrir: (id: string) => void }) {
  const { processos, erroProcessos, recarregarProcessos } = useWorkspace();
  const [busca, setBusca] = useState("");
  const [grupo, setGrupo] = useState<string | null>(null);

  const grupos = useMemo(() => [...new Set((processos ?? []).map((p) => p.grupo))], [processos]);
  const lista = useMemo(() => {
    const termo = semAcento(busca.trim());
    return (processos ?? []).filter(
      (p) => (!grupo || p.grupo === grupo) && (!termo || semAcento(`${p.nome} ${p.descricao} ${explicacoes[p.id]?.resumo ?? ""}`).includes(termo)),
    );
  }, [processos, busca, grupo]);

  return (
    <div className="mx-auto w-full max-w-6xl p-6 sm:p-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Guia de filtros</h1>
          <p className="mt-1 text-sm text-muted-foreground">Entenda o que cada filtro faz antes de aplicar. Abra um para ver a explicação completa.</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar filtro" aria-label="Buscar no guia de filtros" className="pl-8" />
        </div>
      </header>

      {grupos.length > 1 && (
        <div role="radiogroup" aria-label="Grupo" className="mt-5 flex flex-wrap gap-1.5">
          {[null, ...grupos].map((g) => (
            <button
              key={g ?? "todos"}
              role="radio"
              aria-checked={grupo === g}
              onClick={() => setGrupo(g)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                grupo === g ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground hover:border-foreground/30 hover:text-foreground",
              )}
            >
              {g ?? "Todos"}
            </button>
          ))}
        </div>
      )}

      <div className="mt-6">
        {erroProcessos ? (
          <div role="alert" className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
            <div>
              <p className="font-medium">Não foi possível carregar os filtros</p>
              <p className="text-muted-foreground">{erroProcessos}</p>
              <Button size="sm" variant="outline" className="mt-3" onClick={recarregarProcessos}>Tentar de novo</Button>
            </div>
          </div>
        ) : !processos ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}</div>
        ) : !lista.length ? (
          <p className="py-16 text-center text-sm text-muted-foreground">Nenhum filtro encontrado para “{busca}”.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {lista.map((p) => {
              const nParams = Object.keys(p.parametros.properties ?? {}).length;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => onAbrir(p.id)}
                    className="group flex h-full w-full flex-col overflow-hidden rounded-xl border bg-card text-left outline-none transition-shadow hover:border-foreground/20 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <div className="h-44 w-full border-b">
                      <MiniaturaDividida processo={p} />
                    </div>
                    <div className="flex flex-1 flex-col gap-1.5 p-5">
                      <span className="text-xs text-muted-foreground">{p.grupo}</span>
                      <span className="text-lg font-medium">{p.nome}</span>
                      <span className="line-clamp-2 text-sm text-pretty text-muted-foreground">{explicacoes[p.id]?.resumo ?? p.descricao}</span>
                      <span className="mt-auto flex items-center justify-between pt-3 text-xs text-muted-foreground">
                        <TiposBadges tipos={p.tipos} />
                        <span className="flex items-center gap-1">
                          {nParams ? `${nParams} parâmetro${nParams > 1 ? "s" : ""}` : "Sem parâmetros"}
                          <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function Detalhe({ processo, onVoltar }: { processo: ProcessoInfo; onVoltar: () => void }) {
  const w = useWorkspace();
  const e = useEditor();
  const serve = !w.info || processo.tipos.includes(w.info.tipo);
  const motivo = serve ? undefined : `A imagem aberta é ${w.info?.tipo === "cinza" ? "cinza" : "RGB"}; este filtro só funciona com ${processo.tipos.includes("rgb") ? "RGB" : "cinza"}.`;

  const adicionar = () => {
    w.adicionarFiltro(processo.id);
    toast.success(`${processo.nome} adicionado ao editor.`, {
      action: { label: "Ir para o editor", onClick: () => e.setTela("editor") },
    });
  };

  return (
    <div className="mx-auto w-full max-w-6xl p-6 sm:p-10">
      <nav aria-label="Caminho" className="mb-6 flex items-center gap-1 text-sm">
        <Button variant="ghost" size="sm" className="-ml-2" onClick={onVoltar}>
          <ArrowLeft /> Guia de filtros
        </Button>
        <ChevronRight className="size-3.5 text-muted-foreground" />
        <span className="truncate font-medium">{processo.nome}</span>
      </nav>
      <ExplicacaoFiltro
        processo={processo}
        acoes={
          <>
            <Button onClick={() => void e.experimentar(processo.id)} disabled={!serve || w.carregandoImagem} title={motivo}>
              <Play /> {w.arquivo ? "Aplicar na minha imagem" : "Experimentar com o exemplo"}
            </Button>
            <Button variant="outline" onClick={adicionar} disabled={!serve} title={motivo}>
              <Plus /> Adicionar ao editor
            </Button>
            {motivo && <p className="w-full text-xs text-muted-foreground">{motivo}</p>}
          </>
        }
      />
    </div>
  );
}

/** Tela de início: atalhos para começar e o guia com a explicação de cada filtro. */
export function TelaInicio() {
  const { processos } = useWorkspace();
  const [aberto, setAberto] = useState<string | null>(null);
  const processo = processos?.find((p) => p.id === aberto);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      <PainelLateral />
      {/* a key remonta a área ao trocar de página, voltando a rolagem para o topo */}
      <main key={aberto ?? "guia"} className="min-w-0 flex-1 lg:overflow-y-auto">
        {processo ? <Detalhe processo={processo} onVoltar={() => setAberto(null)} /> : <Guia onAbrir={setAberto} />}
      </main>
    </div>
  );
}
