"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import {
  ApiError,
  executarProcesso,
  infoImagem,
  listarProcessos,
  urlPng,
  type InfoImagem,
  type ParametroSchema,
  type ProcessoInfo,
} from "@/lib/api";

export type Filtro = { uid: string; processoId: string; params: Record<string, number | boolean | string> };

export type ImagemResultado = { nome: string; url: string };

export type Resultado = {
  uid: string;
  processoId: string;
  titulo: string;
  params: Record<string, number | boolean | string>;
  status: "carregando" | "ok" | "erro";
  imagens: ImagemResultado[];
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

export const rotuloParams = (params: Filtro["params"]) =>
  Object.entries(params).map(([k, v]) => `${k} = ${typeof v === "number" ? Number(v.toFixed(3)) : String(v)}`);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [info, setInfo] = useState<InfoImagem | null>(null);
  const [carregandoImagem, setCarregandoImagem] = useState(false);

  const [processos, setProcessos] = useState<ProcessoInfo[] | null>(null);
  const [erroProcessos, setErroProcessos] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  const [filtros, setFiltros] = useState<Filtro[]>([]);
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
      if (!/\.png$/i.test(f.name) && f.type !== "image/png") {
        toast.error("Só arquivos .png são aceitos.");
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

  const aplicar = useCallback(async () => {
    if (!arquivo || !processos || !filtros.length) return false;
    const id = ++rodada.current;
    const lote = filtros.map((fi) => {
      const p = processos.find((x) => x.id === fi.processoId)!;
      return { fi, p };
    });
    const iniciais: Resultado[] = lote.map(({ fi, p }) => ({
      uid: crypto.randomUUID(),
      processoId: p.id,
      titulo: p.nome,
      params: { ...fi.params },
      status: "carregando",
      imagens: [],
    }));
    setResultados(iniciais);
    setSelecionados(new Set());
    setAplicando(true);

    const atualizar = (uid: string, patch: Partial<Resultado>) =>
      rodada.current === id && setResultados((r) => r.map((x) => (x.uid === uid ? { ...x, ...patch } : x)));

    await Promise.all(
      iniciais.map(async (res) => {
        const inicio = performance.now();
        try {
          const r = await executarProcesso(res.processoId, arquivo, res.params);
          atualizar(res.uid, {
            status: "ok",
            imagens: Object.entries(r.imagens).map(([nome, b64]) => ({ nome, url: urlPng(b64) })),
            tempoMs: r.tempo_ms,
            totalMs: performance.now() - inicio,
          });
        } catch (e) {
          atualizar(res.uid, { status: "erro", erro: e instanceof Error ? e.message : "Erro desconhecido." });
        }
      }),
    );
    if (rodada.current === id) setAplicando(false);
    return rodada.current === id;
  }, [arquivo, processos, filtros]);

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
      resultados, aplicando, aplicar, selecionados, alternarSelecao, selecionarTodos,
    }),
    [
      arquivo, previewUrl, info, carregandoImagem, definirArquivo, removerImagem,
      processos, erroProcessos, recarregarProcessos,
      filtros, adicionarFiltro, removerFiltro, duplicarFiltro, alterarParam, limparFiltros,
      resultados, aplicando, aplicar, selecionados, alternarSelecao, selecionarTodos,
    ],
  );

  return <WorkspaceContext.Provider value={valor}>{children}</WorkspaceContext.Provider>;
}

export type { ParametroSchema };
