"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { entradaDe, URL_ORIGINAL_EXEMPLO } from "@/lib/explicacoes";
import { imagensTeste, urlTeste, type ImagemTeste } from "@/lib/imagens-teste";
import { arquivosDe, baixar, compartilhar, nomeBase } from "@/lib/exportar";
import { useWorkspace, type Resultado } from "@/lib/workspace";

export type ModoVisualizacao = "comparar" | "lado" | "resultado";
export type PainelMovel = "biblioteca" | "inspetor" | null;
export type Tela = "inicio" | "editor";

type EditorCtx = {
  tela: Tela;
  setTela: (t: Tela) => void;
  /** processo cuja explicação está aberta no editor (diálogo do guia) */
  explicando: string | null;
  explicar: (processoId: string | null) => void;

  /** índice do resultado em foco no canvas; -1 mostra a original */
  foco: number;
  focar: (indice: number) => void;
  resultadoEmFoco: Resultado | null;
  canal: number;
  setCanal: (c: number) => void;
  modo: ModoVisualizacao;
  setModo: (m: ModoVisualizacao) => void;
  painel: PainelMovel;
  setPainel: (p: PainelMovel) => void;
  bibliotecaRecolhida: boolean;
  alternarBiblioteca: () => void;

  abrirArquivo: () => void;
  /** abre o arquivo e, se der certo, vai para o editor */
  abrir: (f: File) => Promise<boolean>;
  /** abre a foto de exemplo (ou outra imagem de /exemplos, como a versão com ruído) */
  usarExemplo: (url?: string) => Promise<boolean>;
  /** imagem de teste aberta (para mostrar o que observar), ou null */
  imagemTeste: ImagemTeste | null;
  abrirTeste: (id: string) => Promise<boolean>;
  galeriaTestes: boolean;
  setGaleriaTestes: (aberta: boolean) => void;
  aplicar: () => void;
  /** adiciona o filtro, abre a imagem de exemplo se não houver imagem e aplica */
  experimentar: (processoId: string) => Promise<void>;
  exportar: (lista: Resultado[]) => void;
  compartilharEmFoco: () => Promise<void>;
};

const Ctx = createContext<EditorCtx | null>(null);

export function useEditor(): EditorCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useEditor fora do EditorProvider");
  return ctx;
}

export function EditorProvider({ children }: { children: ReactNode }) {
  const w = useWorkspace();
  const { arquivo, resultados, definirArquivo } = w;
  const entrada = useRef<HTMLInputElement>(null);

  const [focoBruto, setFoco] = useState(-1);
  const [canalBruto, setCanal] = useState(0);
  const [modo, setModo] = useState<ModoVisualizacao>("comparar");
  const [painel, setPainel] = useState<PainelMovel>(null);
  const [tela, setTela] = useState<Tela>("inicio");
  const [bibliotecaRecolhida, setBibliotecaRecolhida] = useState(false);
  const alternarBiblioteca = useCallback(() => setBibliotecaRecolhida((v) => !v), []);
  const [explicando, explicar] = useState<string | null>(null);
  const [imagemTeste, setImagemTeste] = useState<ImagemTeste | null>(null);
  const [galeriaTestes, setGaleriaTestes] = useState(false);

  // índices fora da lista atual (ex.: depois de trocar a imagem) voltam para a original
  const foco = focoBruto < resultados.length ? focoBruto : -1;
  const resultadoEmFoco = foco >= 0 ? resultados[foco] : null;
  // "canal" percorre as imagens do resultado e depois as auxiliares (espectro, filtro…)
  const canal = resultadoEmFoco && canalBruto < resultadoEmFoco.imagens.length + resultadoEmFoco.auxiliares.length ? canalBruto : 0;

  const focar = useCallback((i: number) => {
    setFoco(i);
    setCanal(0);
  }, []);

  const abrirArquivo = useCallback(() => entrada.current?.click(), []);

  const abrir = useCallback(
    async (f: File) => {
      const ok = await definirArquivo(f);
      if (ok) {
        setTela("editor");
        setImagemTeste(null);
      }
      return ok;
    },
    [definirArquivo],
  );

  const usarExemplo = useCallback(async (url: string = URL_ORIGINAL_EXEMPLO) => {
    let blob: Blob;
    try {
      blob = await (await fetch(url)).blob();
    } catch {
      toast.error("Não foi possível carregar a imagem de exemplo.");
      return false;
    }
    const nome = url === URL_ORIGINAL_EXEMPLO ? "exemplo.png" : url.split("/").pop()!.replace("entrada_", "exemplo_");
    return abrir(new File([blob], nome, { type: "image/png" }));
  }, [abrir]);

  const abrirTeste = useCallback(
    async (id: string) => {
      const teste = imagensTeste.find((t) => t.id === id);
      if (!teste) return false;
      let blob: Blob;
      try {
        blob = await (await fetch(urlTeste(id))).blob();
      } catch {
        toast.error("Não foi possível carregar a imagem de teste.");
        return false;
      }
      const ok = await abrir(new File([blob], `${id}.png`, { type: "image/png" }));
      if (ok) {
        setImagemTeste(teste);
        setGaleriaTestes(false);
      }
      return ok;
    },
    [abrir],
  );

  const aplicarW = w.aplicar;
  const aplicar = useCallback(() => {
    focar(0);
    setPainel(null);
    setTela("editor");
    void aplicarW();
  }, [aplicarW, focar]);

  // "experimentar" precisa esperar o filtro novo e a imagem chegarem ao estado antes de aplicar
  const aplicarQuandoPronto = useRef(false);
  const adicionarFiltro = w.adicionarFiltro;
  const experimentar = useCallback(
    async (processoId: string) => {
      adicionarFiltro(processoId);
      aplicarQuandoPronto.current = true;
      // sem imagem aberta, usa a mesma entrada do exemplo do guia (a versão com ruído, nos filtros que limpam ruído)
      if (!arquivo && !(await usarExemplo(entradaDe(processoId).url))) {
        aplicarQuandoPronto.current = false;
        return;
      }
      setTela("editor");
    },
    [adicionarFiltro, arquivo, usarExemplo],
  );
  const prontoParaAplicar = !!arquivo && w.filtros.length > 0 && !w.aplicando;
  useEffect(() => {
    if (aplicarQuandoPronto.current && prontoParaAplicar) {
      aplicarQuandoPronto.current = false;
      aplicar();
    }
  }, [prontoParaAplicar, aplicar]);

  const exportar = useCallback(
    (lista: Resultado[]) => {
      const base = nomeBase(arquivo);
      const arquivos = lista.flatMap((r) => arquivosDe(r, resultados.indexOf(r), base));
      if (!arquivos.length) return;
      const nome = baixar(arquivos, `${base}_resultados`);
      toast.success(`Baixado: ${nome} (${arquivos.length} ${arquivos.length > 1 ? "imagens" : "imagem"})`);
    },
    [arquivo, resultados],
  );

  const compartilharEmFoco = useCallback(async () => {
    if (!resultadoEmFoco || resultadoEmFoco.status !== "ok") return;
    const base = nomeBase(arquivo);
    const nomeZip = `${base}_${String(foco + 1).padStart(2, "0")}_${resultadoEmFoco.processoId}`;
    const res = await compartilhar(arquivosDe(resultadoEmFoco, foco, base), nomeZip);
    if (res === "copiado") toast.success("Imagem copiada para a área de transferência.");
    else if (res === "baixado") toast.info("Compartilhamento indisponível neste navegador. O arquivo foi baixado.");
    else if (res === "compartilhado") toast.success("Compartilhado.");
  }, [arquivo, foco, resultadoEmFoco]);

  const valor = useMemo<EditorCtx>(
    () => ({
      tela, setTela, explicando, explicar,
      foco, focar, resultadoEmFoco, canal, setCanal, modo, setModo, painel, setPainel, bibliotecaRecolhida, alternarBiblioteca,
      abrirArquivo, abrir, usarExemplo, imagemTeste, abrirTeste, galeriaTestes, setGaleriaTestes, aplicar, experimentar, exportar, compartilharEmFoco,
    }),
    [tela, explicando, foco, focar, resultadoEmFoco, canal, modo, painel, bibliotecaRecolhida, alternarBiblioteca, abrirArquivo, abrir, usarExemplo, imagemTeste, abrirTeste, galeriaTestes, aplicar, experimentar, exportar, compartilharEmFoco],
  );

  return (
    <Ctx.Provider value={valor}>
      <input
        ref={entrada}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/bmp,image/tiff,.png,.jpg,.jpeg,.webp,.bmp,.tif,.tiff"
        className="sr-only"
        tabIndex={-1}
        aria-label="Escolher arquivo de imagem"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void abrir(f);
          e.target.value = ""; // permite escolher o mesmo arquivo de novo
        }}
      />
      {children}
    </Ctx.Provider>
  );
}
