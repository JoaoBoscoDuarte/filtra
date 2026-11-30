"use client";

import { AlertCircle, BookOpen, FlaskConical, Download, FolderOpen, ImagePlus, Loader2, Share2, UploadCloud } from "lucide-react";
import type { ReactNode } from "react";

import { useEditor, type ModoVisualizacao } from "@/components/editor/editor-context";
import { PainelHistogramas, temHistogramas } from "@/components/editor/histogramas";
import { Comparador, Encaixe, Etiqueta, Img } from "@/components/editor/visualizacao";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { useAtalho } from "@/lib/atalho";
import { limparNome } from "@/lib/exportar";
import { cn } from "@/lib/utils";
import { rotuloParams, useWorkspace } from "@/lib/workspace";

const ROTULOS_APOIO: Record<string, string> = {
  espectro: "Espectro",
  filtro: "Filtro H",
  espectro_filtrado: "Espectro × H",
  laplaciano: "Laplaciano ajustado",
  mascara: "Máscara",
  gx: "Gx",
  gy: "Gy",
};
const rotuloApoio = (nome: string) => ROTULOS_APOIO[nome] ?? limparNome(nome);
const DESCRICAO_APOIO: Record<string, string> = {
  espectro: "Magnitude da DFT da imagem preenchida, em escala log e centralizada: o centro são as frequências baixas, as bordas as altas.",
  filtro: "H(u, v) na mesma escala do espectro: branco deixa passar (1), preto bloqueia (0).",
  espectro_filtrado: "O espectro multiplicado pelo filtro, que é o que volta para o domínio do espaço.",
  laplaciano: "O Laplaciano da imagem, ajustado para exibição: o menor valor vira preto e o maior vira branco. Regiões lisas ficam num cinza médio; as bordas aparecem como um par claro e escuro.",
  mascara: "Os detalhes que o aguçamento soma à imagem (original menos borrada), com cinza médio onde não há detalhe: claro é positivo, escuro é negativo.",
  gx: "Derivada horizontal de Sobel (Gx): cinza médio onde a imagem não varia na horizontal; claro onde a intensidade aumenta da esquerda para a direita, escuro onde diminui. Realça bordas verticais.",
  gy: "Derivada vertical de Sobel (Gy), na mesma escala de Gx: realça as bordas horizontais.",
};

const MODOS: { valor: ModoVisualizacao; rotulo: string }[] = [
  { valor: "comparar", rotulo: "Comparar" },
  { valor: "lado", rotulo: "Lado a lado" },
  { valor: "resultado", rotulo: "Resultado" },
];

function Vazio() {
  const { carregandoImagem } = useWorkspace();
  const { abrirArquivo, usarExemplo, setTela, setGaleriaTestes } = useEditor();
  const atalho = useAtalho();
  return (
    <div className="grid flex-1 place-items-center p-6">
      <div className="flex max-w-sm flex-col items-center text-center">
        <div className="grid size-16 place-items-center rounded-2xl border bg-background text-muted-foreground">
          {carregandoImagem ? <Loader2 className="size-5 animate-spin" /> : <UploadCloud className="size-5" />}
        </div>
        <h2 className="mt-4 text-lg font-medium">{carregandoImagem ? "Abrindo a imagem…" : "Nenhuma imagem aberta"}</h2>
        <p className="mt-1 text-sm text-muted-foreground">Arraste uma imagem para a janela ou abra um arquivo. PNG, JPEG, WebP, BMP ou TIFF, em cinza ou RGB, até 20 MB.</p>
        <div className="mt-5 flex flex-col gap-2 self-stretch">
          <Button onClick={abrirArquivo} disabled={carregandoImagem}>
            <FolderOpen /> Abrir imagem… <Kbd className="ml-auto bg-primary-foreground/15 text-primary-foreground">{atalho("O")}</Kbd>
          </Button>
          <Button variant="outline" onClick={() => void usarExemplo()} disabled={carregandoImagem}>
            <ImagePlus /> Usar imagem de exemplo
          </Button>
          <Button variant="outline" onClick={() => setGaleriaTestes(true)} disabled={carregandoImagem}>
            <FlaskConical /> Imagens de teste
          </Button>
          <Button variant="ghost" onClick={() => setTela("inicio")}>
            <BookOpen /> Ver guia de filtros
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Área central: a original ou o resultado em foco, comparado com a original. */
export function Canvas() {
  const { arquivo, previewUrl, info } = useWorkspace();
  const e = useEditor();
  const r = e.resultadoEmFoco;

  if (!arquivo || !previewUrl || !info) return <Vazio />;

  // abas: as imagens do resultado (canais) e depois as de apoio (espectro, filtro…)
  const abas = r?.status === "ok" ? [...r.imagens.map((im) => ({ ...im, apoio: false })), ...r.auxiliares.map((im) => ({ ...im, apoio: true }))] : [];
  const aba = abas[e.canal];
  const imagem = aba && !aba.apoio ? aba : undefined;
  const apoio = aba?.apoio ? aba : undefined;
  const titulo = r ? `${r.titulo}${r.imagens.length > 1 && imagem ? ` · ${limparNome(imagem.nome)}` : ""}` : "Original";
  const histogramas = r?.status === "ok" && temHistogramas(r.extras) ? r.extras : null;

  let corpo: ReactNode;
  if (!r) {
    corpo = (
      <Encaixe largura={info.largura} altura={info.altura}>
        <Img src={previewUrl} alt="Imagem original" />
      </Encaixe>
    );
  } else if (r.status === "carregando") {
    corpo = (
      <Encaixe largura={info.largura} altura={info.altura}>
        <Img src={previewUrl} alt="Imagem original" />
        <div className="absolute inset-0 grid place-items-center bg-background/60 backdrop-blur-[2px]">
          <span className="flex items-center gap-2 text-xs font-medium"><Loader2 className="size-4 animate-spin" /> Processando {r.titulo}…</span>
        </div>
      </Encaixe>
    );
  } else if (apoio) {
    // imagem de apoio (espectro, filtro): não faz sentido comparar com a original
    corpo = (
      <div className="flex size-full flex-col gap-2">
        <Encaixe largura={info.largura} altura={info.altura}>
          <Img src={apoio.url} alt={rotuloApoio(apoio.nome)} />
          <Etiqueta lado="esquerda">{rotuloApoio(apoio.nome)}</Etiqueta>
        </Encaixe>
        <p className="shrink-0 text-center text-xs text-pretty text-muted-foreground">{DESCRICAO_APOIO[apoio.nome] ?? ""}</p>
      </div>
    );
  } else if (r.status === "erro" || !imagem) {
    corpo = (
      <div className="grid size-full place-items-center">
        <div role="alert" className="flex max-w-sm items-start gap-3 rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
          <div>
            <p className="font-medium">Não foi possível aplicar {r.titulo}</p>
            <p className="text-muted-foreground">{r.erro}</p>
          </div>
        </div>
      </div>
    );
  } else if (e.modo === "comparar") {
    corpo = <Comparador original={previewUrl} resultado={imagem.url} titulo={titulo} largura={info.largura} altura={info.altura} />;
  } else if (e.modo === "lado") {
    corpo = (
      <div className="grid size-full grid-cols-1 grid-rows-2 gap-4 sm:grid-cols-2 sm:grid-rows-1">
        <Encaixe largura={info.largura} altura={info.altura}>
          <Img src={previewUrl} alt="Imagem original" />
          <Etiqueta lado="esquerda">Original</Etiqueta>
        </Encaixe>
        <Encaixe largura={info.largura} altura={info.altura}>
          <Img src={imagem.url} alt={`Resultado: ${titulo}`} />
          <Etiqueta lado="esquerda">{titulo}</Etiqueta>
        </Encaixe>
      </div>
    );
  } else {
    corpo = (
      <Encaixe largura={info.largura} altura={info.altura}>
        <Img src={imagem.url} alt={`Resultado: ${titulo}`} />
      </Encaixe>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-12 shrink-0 items-center gap-2 border-b bg-background px-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <h2 className="truncate text-base font-medium">
            {r && <span className="text-muted-foreground tabular-nums">{r.cadeia ? `Passo ${e.foco + 1}` : e.foco + 1} · </span>}
            {r ? (r.cadeia ? r.cadeia.join(" → ") : r.titulo) : "Original"}
          </h2>
          {r && (
            <span className="hidden truncate font-mono text-xs text-muted-foreground md:inline">{rotuloParams(r.params).join("  ")}</span>
          )}
        </div>

        {abas.length > 1 && (
          <div role="tablist" aria-label="Imagem exibida" className="flex rounded-md border p-0.5">
            {abas.map((a, i) => (
              <button
                key={a.nome}
                role="tab"
                aria-selected={i === e.canal}
                onClick={() => e.setCanal(i)}
                title={a.apoio ? DESCRICAO_APOIO[a.nome] : undefined}
                className={cn(
                  "rounded px-2.5 py-1 text-sm font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                  a.apoio && i === r!.imagens.length && "ml-1 border-l pl-3",
                  i === e.canal ? "bg-muted" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {a.apoio ? rotuloApoio(a.nome) : r!.imagens.length > 1 ? limparNome(a.nome) : "Resultado"}
              </button>
            ))}
          </div>
        )}

        {r?.status === "ok" && (
          <>
            <div role="radiogroup" aria-label="Modo de visualização" className="hidden rounded-md border p-0.5 sm:flex">
              {MODOS.map((m) => (
                <button
                  key={m.valor}
                  role="radio"
                  aria-checked={e.modo === m.valor}
                  onClick={() => e.setModo(m.valor)}
                  className={cn("rounded px-2.5 py-1 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/50", e.modo === m.valor ? "bg-muted" : "text-muted-foreground hover:text-foreground")}
                >
                  {m.rotulo}
                </button>
              ))}
            </div>
            <Button variant="ghost" size="icon" onClick={() => void e.compartilharEmFoco()} aria-label="Compartilhar resultado" title="Compartilhar">
              <Share2 />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => e.exportar([r])} aria-label="Baixar resultado" title={r.imagens.length > 1 ? "Baixar .zip" : "Baixar PNG"}>
              <Download />
            </Button>
          </>
        )}
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="min-w-0 flex-1 bg-muted/40 p-4 sm:p-6">{corpo}</div>
        {histogramas && (
          <aside aria-label="Informações do resultado" className="w-80 shrink-0 overflow-y-auto border-l bg-background p-4">
            <PainelHistogramas extras={histogramas} />
          </aside>
        )}
      </div>
    </div>
  );
}
