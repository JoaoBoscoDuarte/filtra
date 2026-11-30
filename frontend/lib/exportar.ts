import { zipSync } from "fflate";

import type { Resultado } from "@/lib/workspace";

export type ArquivoExport = { nome: string; bytes: Uint8Array<ArrayBuffer> };

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
export const limparNome = (s: string) => semAcento(s).replace(/[^\w.-]+/g, "_").replace(/^_+|_+$/g, "") || "imagem";

export function nomeBase(arquivo: File | null) {
  return limparNome((arquivo?.name ?? "imagem").replace(/\.(png|jpe?g|webp|bmp|tiff?)$/i, ""));
}

function bytesDe(dataUrl: string): Uint8Array<ArrayBuffer> {
  const bin = atob(dataUrl.slice(dataUrl.indexOf(",") + 1));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Arquivos PNG de um resultado, nomeados `<imagem>_<n>_<filtro>[_<canal>].png`. */
export function arquivosDe(r: Resultado, indice: number, base: string): ArquivoExport[] {
  const n = String(indice + 1).padStart(2, "0");
  const multi = r.imagens.length > 1;
  return r.imagens.map((im) => ({
    nome: `${base}_${n}_${r.processoId}${multi ? `_${limparNome(im.nome)}` : ""}.png`,
    bytes: bytesDe(im.url),
  }));
}

function salvar(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Um arquivo vira PNG; vários viram um .zip. Devolve o nome salvo. */
export function baixar(arquivos: ArquivoExport[], nomeZip: string): string {
  if (arquivos.length === 1) {
    salvar(new Blob([arquivos[0].bytes], { type: "image/png" }), arquivos[0].nome);
    return arquivos[0].nome;
  }
  // PNG já é comprimido: guarda sem recomprimir (nível 0) para ser rápido
  const zip = zipSync(Object.fromEntries(arquivos.map((a) => [a.nome, [a.bytes, { level: 0 }]])));
  salvar(new Blob([zip as Uint8Array<ArrayBuffer>], { type: "application/zip" }), `${nomeZip}.zip`);
  return `${nomeZip}.zip`;
}

export type ResultadoCompartilhar = "compartilhado" | "copiado" | "baixado" | "cancelado";

/** Web Share API com arquivos; sem suporte, copia a imagem (se for uma) ou baixa. */
export async function compartilhar(arquivos: ArquivoExport[], nomeZip: string): Promise<ResultadoCompartilhar> {
  const files = arquivos.map((a) => new File([a.bytes], a.nome, { type: "image/png" }));
  if (navigator.canShare?.({ files })) {
    try {
      await navigator.share({ files, title: "Resultado do filtra" });
      return "compartilhado";
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return "cancelado";
    }
  }
  if (files.length === 1 && typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": files[0] })]);
      return "copiado";
    } catch {}
  }
  baixar(arquivos, nomeZip);
  return "baixado";
}
