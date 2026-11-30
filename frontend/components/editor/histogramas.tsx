"use client";

import { useId, useState, type PointerEvent } from "react";

/** Extras da equalização: 256 contagens antes e depois, e a transformação T(r). */
export type ExtrasHistograma = {
  histograma_original: number[];
  histograma_resultado: number[];
  transformacao?: number[];
};

export const temHistogramas = (extras: Record<string, unknown>): extras is ExtrasHistograma =>
  Array.isArray(extras.histograma_original) && Array.isArray(extras.histograma_resultado);

const L = 256;
const W = 300; // coordenadas internas do SVG; ele escala com a largura do painel
const H = 96;
const M = { esq: 4, dir: 4, topo: 6, base: 18 };
const larguraUtil = W - M.esq - M.dir;
const alturaUtil = H - M.topo - M.base;
const xDe = (r: number) => M.esq + (r / (L - 1)) * larguraUtil;
const nivelDe = (svgX: number) => Math.round(Math.min(L - 1, Math.max(0, ((svgX - M.esq) / larguraUtil) * (L - 1))));
const fmt = (n: number) => n.toLocaleString("pt-BR");

/** Posição do ponteiro em coordenadas do SVG (o SVG é responsivo, então converte pela largura real). */
function nivelNoPonteiro(e: PointerEvent<SVGSVGElement>) {
  const caixa = e.currentTarget.getBoundingClientRect();
  return nivelDe(((e.clientX - caixa.left) / caixa.width) * W);
}

function EixoX() {
  return (
    <g className="fill-muted-foreground text-[9px]" aria-hidden>
      <line x1={M.esq} x2={W - M.dir} y1={H - M.base} y2={H - M.base} className="stroke-border" strokeWidth={1} />
      {[0, 64, 128, 192, 255].map((r) => (
        <text key={r} x={xDe(r)} y={H - 5} textAnchor={r === 0 ? "start" : r === 255 ? "end" : "middle"}>
          {r}
        </text>
      ))}
    </g>
  );
}

function Dica({ nivel, texto }: { nivel: number; texto: string }) {
  const x = xDe(nivel);
  const ancora = x > W * 0.6 ? "end" : "start";
  return (
    <g pointerEvents="none">
      <line x1={x} x2={x} y1={M.topo} y2={H - M.base} className="stroke-foreground/40" strokeWidth={1} />
      <text x={ancora === "end" ? x - 4 : x + 4} y={M.topo + 8} textAnchor={ancora} className="fill-foreground text-[10px] font-medium [paint-order:stroke] stroke-background [stroke-width:3px]">
        {texto}
      </text>
    </g>
  );
}

/** Histograma de 256 níveis como área (linha de 2 px e preenchimento leve), com escala vertical dada. */
function Histograma({ titulo, contagens, maximo, total }: { titulo: string; contagens: number[]; maximo: number; total: number }) {
  const [nivel, setNivel] = useState<number | null>(null);
  const yDe = (c: number) => H - M.base - (c / maximo) * alturaUtil;
  const pontos = contagens.map((c, r) => `${xDe(r).toFixed(2)},${yDe(c).toFixed(2)}`).join(" L");
  const linha = `M${pontos}`;
  const area = `${linha} L${xDe(L - 1)},${H - M.base} L${xDe(0)},${H - M.base} Z`;
  const ocupados = contagens.filter((c) => c > 0).length;

  return (
    <figure className="space-y-1">
      <figcaption className="flex items-baseline justify-between text-xs">
        <span className="font-medium">{titulo}</span>
        <span className="text-muted-foreground tabular-nums">{ocupados} níveis usados</span>
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full touch-none text-foreground"
        role="img"
        aria-label={`${titulo}: ${ocupados} de 256 níveis de cinza têm pixels.`}
        onPointerMove={(e) => setNivel(nivelNoPonteiro(e))}
        onPointerLeave={() => setNivel(null)}
      >
        <path d={area} className="fill-current opacity-10" />
        <path d={linha} fill="none" className="stroke-current" strokeWidth={1.5} strokeLinejoin="round" />
        <EixoX />
        {nivel !== null && (
          <Dica nivel={nivel} texto={`r = ${nivel}: ${fmt(contagens[nivel])} px (${((100 * contagens[nivel]) / total).toLocaleString("pt-BR", { maximumFractionDigits: 2 })} %)`} />
        )}
      </svg>
    </figure>
  );
}

/** Curva T(r) da equalização, com a diagonal s = r de referência. */
function Transformacao({ valores }: { valores: number[] }) {
  const [nivel, setNivel] = useState<number | null>(null);
  const yDe = (s: number) => H - M.base - (s / (L - 1)) * alturaUtil;
  const linha = `M${valores.map((s, r) => `${xDe(r).toFixed(2)},${yDe(s).toFixed(2)}`).join(" L")}`;
  return (
    <figure className="space-y-1">
      <figcaption className="flex items-baseline justify-between text-xs">
        <span className="font-medium">Transformação s = T(r)</span>
        <span className="text-muted-foreground">diagonal = sem mudança</span>
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full touch-none text-foreground"
        role="img"
        aria-label="Curva de transformação da equalização: cada nível r de entrada vira o nível s = T(r)."
        onPointerMove={(e) => setNivel(nivelNoPonteiro(e))}
        onPointerLeave={() => setNivel(null)}
      >
        <line x1={xDe(0)} y1={yDe(0)} x2={xDe(255)} y2={yDe(255)} className="stroke-border" strokeWidth={1} />
        <path d={linha} fill="none" className="stroke-current" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <EixoX />
        {nivel !== null && <Dica nivel={nivel} texto={`r = ${nivel} → s = ${valores[nivel]}`} />}
      </svg>
    </figure>
  );
}

/** Painel com os histogramas antes e depois (mesma escala vertical) e a curva T(r), mais a tabela de valores. */
export function PainelHistogramas({ extras }: { extras: ExtrasHistograma }) {
  const idTabela = useId();
  const { histograma_original: antes, histograma_resultado: depois, transformacao } = extras;
  const total = antes.reduce((a, b) => a + b, 0);
  // escala comum para comparar as duas formas; o pico isolado mais alto não achata o resto
  const maximo = Math.max(...antes, ...depois, 1);

  return (
    <section aria-label="Histogramas" className="space-y-4">
      <Histograma titulo="Histograma da original" contagens={antes} maximo={maximo} total={total} />
      <Histograma titulo="Histograma equalizado" contagens={depois} maximo={maximo} total={total} />
      {transformacao && <Transformacao valores={transformacao} />}
      <details className="text-xs">
        <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Ver valores em tabela</summary>
        <div className="mt-2 max-h-56 overflow-y-auto rounded-md border">
          <table id={idTabela} className="w-full text-right tabular-nums">
            <thead className="sticky top-0 bg-background text-muted-foreground">
              <tr>
                <th className="px-2 py-1 font-medium">r</th>
                <th className="px-2 py-1 font-medium">antes</th>
                <th className="px-2 py-1 font-medium">depois</th>
                {transformacao && <th className="px-2 py-1 font-medium">T(r)</th>}
              </tr>
            </thead>
            <tbody>
              {antes.map((c, r) =>
                c || depois[r] ? (
                  <tr key={r} className="border-t">
                    <td className="px-2 py-0.5">{r}</td>
                    <td className="px-2 py-0.5">{fmt(c)}</td>
                    <td className="px-2 py-0.5">{fmt(depois[r])}</td>
                    {transformacao && <td className="px-2 py-0.5">{transformacao[r]}</td>}
                  </tr>
                ) : null,
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-1 text-muted-foreground">Só os níveis com pixels antes ou depois.</p>
      </details>
    </section>
  );
}
