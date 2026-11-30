export type TipoImagem = "cinza" | "rgb";

export type InfoImagem = { tipo: TipoImagem; largura: number; altura: number };

/** Trecho do JSON schema do Pydantic que a interface sabe desenhar. */
export type ParametroSchema = {
  type?: "integer" | "number" | "boolean" | "string";
  title?: string;
  description?: string;
  default?: number | boolean | string;
  minimum?: number;
  maximum?: number;
  step?: number;
  enum?: string[];
};

export type ProcessoInfo = {
  id: string;
  nome: string;
  grupo: string;
  descricao: string;
  tipos: TipoImagem[];
  /** nomes das imagens devolvidas; com mais de uma, o processo só pode fechar uma sequência */
  saidas: string[];
  parametros: { properties?: Record<string, ParametroSchema> };
};

export type RespostaProcesso = {
  imagens: Record<string, string>; // nome -> PNG em base64
  extras: Record<string, unknown>;
  auxiliares: Record<string, string>; // imagens de apoio (espectro, filtro): só para exibir
  tempo_ms: number;
};

export class ApiError extends Error {}

async function erroDe(r: Response): Promise<ApiError> {
  try {
    const { detail } = await r.json();
    if (typeof detail === "string") return new ApiError(detail);
    if (Array.isArray(detail) && detail.length) {
      // o Pydantic prefixa as mensagens de validadores próprios com "Value error, "
      return new ApiError(detail.map((d: { loc?: unknown[]; msg: string }) => `${d.loc?.at(-1) ?? ""}: ${d.msg.replace(/^Value error, /, "")}`).join("; "));
    }
  } catch {}
  return new ApiError(`Erro ${r.status} ao falar com o servidor.`);
}

async function chamar(url: string, init?: RequestInit): Promise<Response> {
  let r: Response;
  try {
    r = await fetch(url, init);
  } catch {
    throw new ApiError("Não foi possível falar com o servidor. Ele está rodando?");
  }
  if (!r.ok) throw await erroDe(r);
  return r;
}

export async function listarProcessos(): Promise<ProcessoInfo[]> {
  return (await chamar("/api/processos")).json();
}

export async function infoImagem(arquivo: File): Promise<InfoImagem> {
  const f = new FormData();
  f.append("arquivo", arquivo);
  return (await chamar("/api/imagem/info", { method: "POST", body: f })).json();
}

export async function executarProcesso(id: string, arquivo: File, params: Record<string, unknown>): Promise<RespostaProcesso> {
  const f = new FormData();
  f.append("arquivo", arquivo);
  f.append("params", JSON.stringify(params));
  return (await chamar(`/api/processos/${id}`, { method: "POST", body: f })).json();
}

export const urlPng = (b64: string) => `data:image/png;base64,${b64}`;

/** PNG em data URL (resultado de um passo) de volta para arquivo, para virar a entrada do próximo passo. */
export function arquivoDeDataUrl(url: string, nome: string): File {
  const bin = atob(url.slice(url.indexOf(",") + 1));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new File([bytes], nome, { type: "image/png" });
}
