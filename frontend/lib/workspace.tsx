"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import {
  ApiError,
  arquivoDeDataUrl,
  executarProcesso,
  infoImagem,
  listarProcessos,
  urlPng,
  type InfoImagem,
  type ParametroSchema,
  type ProcessoInfo,
} from "@/lib/api";

export type Filtro = { uid: string; processoId: string; params: Record<string, number | boolean | string> };

/** "separado": cada filtro sobre a original. "sequencia": cada filtro sobre o resultado do anterior. */
export type ModoAplicacao = "separado" | "sequencia";

export type ImagemResultado = { nome: string; url: string };

export type Resultado = {
  uid: string;
  processoId: string;
  titulo: string;
  params: Record<string, number | boolean | string>;
  status: "carregando" | "ok" | "erro";
  /** em sequência: nomes dos passos até este, inclusive (ex.: ["Ruído sal", "Mediana"]) */
  cadeia?: string[];
  imagens: ImagemResultado[];
  /** imagens de apoio (espectro, filtro H…): exibidas, mas nunca viram entrada de outro passo */
  auxiliares: ImagemResultado[];
  /** dados extras do processo (ex.: histogramas da equalização) */
  extras: Record<string, unknown>;
  tempoMs?: number; // processamento no servidor
  totalMs?: number; // ida e volta + decodificação (rede + renderização)
  erro?: string;
};

type Ctx = {
  arquivo: File | null;
  previewUrl: string | null;
  info: InfoImagem | null;
  carregandoImagem: boolean;
  definirArquivo: (f: File) => Promise<boolean>;
  removerImagem: () => void;

  processos: ProcessoInfo[] | null;
  erroProcessos: string | null;
  recarregarProcessos: () => void;

  filtros: Filtro[];
  adicionarFiltro: (processoId: string, params?: Filtro["params"]) => void;
  removerFiltro: (uid: string) => void;
  duplicarFiltro: (uid: string) => void;
  alterarParam: (uid: string, chave: string, valor: number | boolean | string) => void;
  limparFiltros: () => void;
  moverFiltro: (uid: string, delta: -1 | 1) => void;
  modoAplicacao: ModoAplicacao;
  setModoAplicacao: (m: ModoAplicacao) => void;
  /** em sequência, um processo com várias saídas (RGB, HSV) fora da última posição; null se a pilha é válida */
  erroSequencia: string | null;

  resultados: Resultado[];
  aplicando: boolean;
  aplicar: () => Promise<boolean>;
  selecionados: Set<string>;
  alternarSelecao: (uid: string) => void;
  selecionarTodos: (marcar: boolean) => void;
};

const WorkspaceContext = createContext<Ctx | null>(null);

export function useWorkspace(): Ctx {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace fora do WorkspaceProvider");
  return ctx;
}

export const paramsPadrao = (p: ProcessoInfo): Filtro["params"] =>
  Object.fromEntries(
    Object.entries(p.parametros.properties ?? {})
      .filter(([, s]) => s.default !== undefined)
      .map(([k, s]) => [k, s.default as number | boolean | string]),
  );

/** Símbolo de cada parâmetro como no livro (D₀, γ, σ…), para rótulos curtos. */
export const SIMBOLOS_PARAMETROS: Record<string, string> = {
  gama: "γ",
  corte: "D₀",
  ordem: "n",
  sigma: "σ",
  desvio: "σ",
  media: "μ",
  proporcao_sal: "proporção de sal",
  a: "A",
  b: "B",
  janela_maxima: "Smax",
};

const valorRotulo = (v: number | boolean | string) =>
  typeof v === "number" ? Number(v.toFixed(3)).toLocaleString("pt-BR") : typeof v === "boolean" ? (v ? "sim" : "não") : v;

export const rotuloParams = (params: Filtro["params"]) =>
  Object.entries(params).map(([k, v]) => `${SIMBOLOS_PARAMETROS[k] ?? k} = ${valorRotulo(v)}`);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [info, setInfo] = useState<InfoImagem | null>(null);
  const [carregandoImagem, setCarregandoImagem] = useState(false);

  const [processos, setProcessos] = useState<ProcessoInfo[] | null>(null);
  const [erroProcessos, setErroProcessos] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  const [filtros, setFiltros] = useState<Filtro[]>([]);
  const [modoAplicacao, setModoAplicacao] = useState<ModoAplicacao>("separado");
  const [resultados, setResultados] = useState<Resultado[]>([]);
  const [aplicando, setAplicando] = useState(false);
  const [selecionados, setSelecionados] = useState<Set<string>>(new Set());
  const rodada = useRef(0);

  useEffect(() => {
    let vivo = true;
    listarProcessos()
      .then((p) => vivo && (setProcessos(p), setErroProcessos(null)))
      .catch((e: Error) => vivo && setErroProcessos(e.message));
    return () => {
      vivo = false;
    };
  }, [tentativa]);

  const recarregarProcessos = useCallback(() => {
    setErroProcessos(null);
    setTentativa((t) => t + 1);
  }, []);

  const limparResultados = useCallback(() => {
    rodada.current++; // invalida requisições em andamento
    setResultados([]);
    setSelecionados(new Set());
    setAplicando(false);
  }, []);

  const removerImagem = useCallback(() => {
    setPreviewUrl((u) => (u && URL.revokeObjectURL(u), null));
    setArquivo(null);
    setInfo(null);
    limparResultados();
  }, [limparResultados]);

  const definirArquivo = useCallback(
    async (f: File) => {
      if (!/\.(png|jpe?g|webp|bmp|tiff?)$/i.test(f.name) && !/^image\/(png|jpeg|webp|bmp|tiff)$/.test(f.type)) {
        toast.error("Formato não suportado. Use PNG, JPEG, WebP, BMP ou TIFF.");
        return false;
      }
      setCarregandoImagem(true);
      try {
        const novaInfo = await infoImagem(f);
        setPreviewUrl((u) => (u && URL.revokeObjectURL(u), URL.createObjectURL(f)));
        setArquivo(f);
        setInfo(novaInfo);
        limparResultados();
        // filtros que não servem para o novo tipo saem da lista
        const restantes = filtros.filter((fi) => {
          const p = processos?.find((x) => x.id === fi.processoId);
          return !p || p.tipos.includes(novaInfo.tipo);
        });
        if (restantes.length !== filtros.length) {
          const nomes = filtros
            .filter((fi) => !restantes.includes(fi))
            .map((fi) => processos?.find((x) => x.id === fi.processoId)?.nome);
          setFiltros(restantes);
          toast.info(`Removidos por não servirem para imagem ${novaInfo.tipo === "cinza" ? "cinza" : "RGB"}: ${[...new Set(nomes)].join(", ")}.`);
        }
        return true;
      } catch (e) {
        toast.error(e instanceof ApiError ? e.message : "Não foi possível abrir a imagem.");
        return false;
      } finally {
        setCarregandoImagem(false);
      }
    },
    [limparResultados, processos, filtros],
  );

  const adicionarFiltro = useCallback(
    (processoId: string, params?: Filtro["params"]) => {
      const p = processos?.find((x) => x.id === processoId);
      if (!p) return;
      setFiltros((f) => [...f, { uid: crypto.randomUUID(), processoId, params: { ...paramsPadrao(p), ...params } }]);
    },
    [processos],
  );
  const removerFiltro = useCallback((uid: string) => setFiltros((f) => f.filter((x) => x.uid !== uid)), []);
  const duplicarFiltro = useCallback(
    (uid: string) =>
      setFiltros((f) => {
        const i = f.findIndex((x) => x.uid === uid);
        if (i < 0) return f;
        const copia = { ...f[i], uid: crypto.randomUUID(), params: { ...f[i].params } };
        return [...f.slice(0, i + 1), copia, ...f.slice(i + 1)];
      }),
    [],
  );
  const alterarParam = useCallback(
    (uid: string, chave: string, valor: number | boolean | string) =>
      setFiltros((f) => f.map((x) => (x.uid === uid ? { ...x, params: { ...x.params, [chave]: valor } } : x))),
    [],
  );
  const limparFiltros = useCallback(() => setFiltros([]), []);
  const moverFiltro = useCallback(
    (uid: string, delta: -1 | 1) =>
      setFiltros((f) => {
        const i = f.findIndex((x) => x.uid === uid);
        const j = i + delta;
        if (i < 0 || j < 0 || j >= f.length) return f;
        const n = [...f];
        [n[i], n[j]] = [n[j], n[i]];
        return n;
      }),
    [],
  );

  const erroSequencia = useMemo(() => {
    if (modoAplicacao !== "sequencia") return null;
    const i = filtros.findIndex((fi, k) => k < filtros.length - 1 && (processos?.find((x) => x.id === fi.processoId)?.saidas.length ?? 1) > 1);
    if (i < 0) return null;
    const p = processos!.find((x) => x.id === filtros[i].processoId)!;
    return `${p.nome} gera ${p.saidas.length} imagens (${p.saidas.join(", ")}) e por isso só pode ser o último passo da sequência.`;
  }, [modoAplicacao, filtros, processos]);

  const aplicar = useCallback(async () => {
    if (!arquivo || !processos || !filtros.length) return false;
    if (erroSequencia) {
      toast.error(erroSequencia);
      return false;
    }
    const sequencia = modoAplicacao === "sequencia";
    const id = ++rodada.current;
    const lote = filtros.map((fi) => {
      const p = processos.find((x) => x.id === fi.processoId)!;
      return { fi, p };
    });
    const iniciais: Resultado[] = lote.map(({ fi, p }, i) => ({
      uid: crypto.randomUUID(),
      processoId: p.id,
      titulo: p.nome,
      params: { ...fi.params },
      status: "carregando",
      imagens: [],
      auxiliares: [],
      extras: {},
      cadeia: sequencia ? lote.slice(0, i + 1).map((x) => x.p.nome) : undefined,
    }));
    setResultados(iniciais);
    setSelecionados(new Set());
    setAplicando(true);

    const atualizar = (uid: string, patch: Partial<Resultado>) =>
      rodada.current === id && setResultados((r) => r.map((x) => (x.uid === uid ? { ...x, ...patch } : x)));

    const rodar = async (res: Resultado, entrada: File) => {
      const inicio = performance.now();
      try {
        const r = await executarProcesso(res.processoId, entrada, res.params);
        const imagens = Object.entries(r.imagens).map(([nome, b64]) => ({ nome, url: urlPng(b64) }));
        const auxiliares = Object.entries(r.auxiliares ?? {}).map(([nome, b64]) => ({ nome, url: urlPng(b64) }));
        atualizar(res.uid, { status: "ok", imagens, auxiliares, extras: r.extras ?? {}, tempoMs: r.tempo_ms, totalMs: performance.now() - inicio });
        return imagens;
      } catch (e) {
        atualizar(res.uid, { status: "erro", erro: e instanceof Error ? e.message : "Erro desconhecido." });
        return null;
      }
    };

    if (sequencia) {
      // um passo por vez: a saída de cada passo vira a entrada do próximo
      let entrada: File = arquivo;
      for (let i = 0; i < iniciais.length; i++) {
        if (rodada.current !== id) return false;
        const imagens = await rodar(iniciais[i], entrada);
        if (!imagens) {
          for (const res of iniciais.slice(i + 1)) atualizar(res.uid, { status: "erro", erro: `Não executado: o passo ${i + 1} falhou.` });
          break;
        }
        entrada = arquivoDeDataUrl(imagens[0].url, `passo_${i + 1}.png`);
      }
    } else {
      await Promise.all(iniciais.map((res) => rodar(res, arquivo)));
    }
    if (rodada.current === id) setAplicando(false);
    return rodada.current === id;
  }, [arquivo, processos, filtros, modoAplicacao, erroSequencia]);

  const alternarSelecao = useCallback(
    (uid: string) =>
      setSelecionados((s) => {
        const n = new Set(s);
        if (!n.delete(uid)) n.add(uid);
        return n;
      }),
    [],
  );
  const selecionarTodos = useCallback(
    (marcar: boolean) => setSelecionados(marcar ? new Set(resultados.filter((r) => r.status === "ok").map((r) => r.uid)) : new Set()),
    [resultados],
  );

  const valor = useMemo<Ctx>(
    () => ({
      arquivo, previewUrl, info, carregandoImagem, definirArquivo, removerImagem,
      processos, erroProcessos, recarregarProcessos,
      filtros, adicionarFiltro, removerFiltro, duplicarFiltro, alterarParam, limparFiltros,
      moverFiltro, modoAplicacao, setModoAplicacao, erroSequencia,
      resultados, aplicando, aplicar, selecionados, alternarSelecao, selecionarTodos,
    }),
    [
      arquivo, previewUrl, info, carregandoImagem, definirArquivo, removerImagem,
      processos, erroProcessos, recarregarProcessos,
      filtros, adicionarFiltro, removerFiltro, duplicarFiltro, alterarParam, limparFiltros,
      moverFiltro, modoAplicacao, erroSequencia,
      resultados, aplicando, aplicar, selecionados, alternarSelecao, selecionarTodos,
    ],
  );

  return <WorkspaceContext.Provider value={valor}>{children}</WorkspaceContext.Provider>;
}

export type { ParametroSchema };
