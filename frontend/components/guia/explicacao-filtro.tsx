"use client";

import { AlertTriangle, ImageOff } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Comparador } from "@/components/editor/visualizacao";
import { Formula, TextoMath } from "@/components/guia/latex";
import { Badge } from "@/components/ui/badge";
import type { ProcessoInfo } from "@/lib/api";
import { entradaDe, explicacoes, urlExemplo } from "@/lib/explicacoes";
import { cn } from "@/lib/utils";

const fmt = (v: unknown) => (typeof v === "number" ? v.toLocaleString("pt-BR", { maximumFractionDigits: 3 }) : String(v));

export function TiposBadges({ tipos }: { tipos: ProcessoInfo["tipos"] }) {
  return (
    <span className="flex gap-1">
      {tipos.includes("cinza") && <Badge variant="outline" className="h-5 px-1.5 text-xs">Cinza</Badge>}
      {tipos.includes("rgb") && <Badge variant="outline" className="h-5 px-1.5 text-xs">RGB</Badge>}
    </span>
  );
}

/** Antes/depois com a imagem de exemplo; abas quando o filtro gera várias saídas. */
export function ExemploVisual({ processo }: { processo: ProcessoInfo }) {
  const exp = explicacoes[processo.id];
  const [i, setI] = useState(0);
  if (!exp?.exemplos.length) {
    return (
      <div className="grid aspect-square w-full place-items-center rounded-lg border border-dashed text-xs text-muted-foreground">
        <span className="flex flex-col items-center gap-2"><ImageOff className="size-5" /> Sem exemplo ainda</span>
      </div>
    );
  }
  const ex = exp.exemplos[Math.min(i, exp.exemplos.length - 1)];
  const entrada = entradaDe(processo.id);
  return (
    <figure className="space-y-2">
      <div className="aspect-square w-full">
        <Comparador original={entrada.url} rotuloOriginal={entrada.rotulo} resultado={urlExemplo(processo.id, ex.saida)} titulo={ex.rotulo} largura={1} altura={1} />
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>Arraste a divisória para comparar{exp.paramsExemplo ? ` · ${exp.paramsExemplo}` : ""}</span>
        {exp.exemplos.length > 1 && (
          <span role="tablist" aria-label="Saída do exemplo" className="flex rounded-md border p-0.5">
            {exp.exemplos.map((e, j) => (
              <button
                key={e.saida}
                role="tab"
                aria-selected={j === i}
                onClick={() => setI(j)}
                className={cn("rounded px-2 py-0.5 font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/50", j === i ? "bg-muted text-foreground" : "hover:text-foreground")}
              >
                {e.saida}
              </button>
            ))}
          </span>
        )}
      </figcaption>
    </figure>
  );
}

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">{titulo}</h3>
      {children}
    </section>
  );
}

/** Texto completo do guia para um processo: o que faz, como funciona, fórmula, parâmetros e quando usar. */
export function ExplicacaoFiltro({ processo, acoes, compacto = false }: { processo: ProcessoInfo; acoes?: ReactNode; compacto?: boolean }) {
  const exp = explicacoes[processo.id];
  const params = Object.entries(processo.parametros.properties ?? {});

  return (
    <article className={cn("grid gap-8", compacto ? "md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]" : "lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]")}>
      <div className={cn("space-y-4", !compacto && "lg:sticky lg:top-0 lg:self-start")}>
        <ExemploVisual processo={processo} />
        {acoes && <div className="flex flex-wrap gap-2">{acoes}</div>}
      </div>

      <div className="min-w-0 space-y-6">
        <header className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>{processo.grupo}</span>
            <TiposBadges tipos={processo.tipos} />
          </div>
          <h2 className={cn("font-semibold tracking-tight", compacto ? "text-xl" : "text-2xl")}>{processo.nome}</h2>
          <p className="text-base text-pretty text-muted-foreground">{exp?.resumo ?? processo.descricao}</p>
        </header>

        {exp && (
          <Secao titulo="Como funciona">
            <div className="space-y-2 text-sm leading-relaxed text-pretty">
              {exp.comoFunciona.map((t) => <p key={t}>{t}</p>)}
            </div>
          </Secao>
        )}

        {exp?.formula && (
          <Secao titulo="Fórmula">
            <div className="rounded-lg border bg-muted/50 px-4 py-3">
              <Formula tex={exp.formula.expressao} />
              <ul className="mt-2 space-y-0.5 text-xs text-muted-foreground">
                {exp.formula.legenda.map((l) => <li key={l}><TextoMath texto={l} /></li>)}
              </ul>
            </div>
          </Secao>
        )}

        <Secao titulo="Parâmetros">
          {params.length ? (
            <dl className="divide-y rounded-lg border">
              {params.map(([k, s]) => (
                <div key={k} className="space-y-1 px-4 py-3">
                  <dt className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span className="text-sm font-medium">{s.title ?? k}</span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {s.minimum !== undefined && s.maximum !== undefined && `${fmt(s.minimum)} a ${fmt(s.maximum)}`}
                      {s.default !== undefined && ` · padrão ${fmt(s.default)}`}
                    </span>
                  </dt>
                  <dd className="text-sm text-muted-foreground text-pretty">{exp?.parametros?.[k] ?? s.description}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">Nenhum. O filtro tem uma única forma de ser aplicado.</p>
          )}
        </Secao>

        {exp && (
          <Secao titulo="Quando usar">
            <ul className="list-disc space-y-1 pl-5 text-sm marker:text-muted-foreground">
              {exp.quandoUsar.map((q) => <li key={q}>{q}</li>)}
            </ul>
          </Secao>
        )}

        {exp?.atencao && (
          <p className="flex gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-sm">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            {exp.atencao}
          </p>
        )}
      </div>
    </article>
  );
}
