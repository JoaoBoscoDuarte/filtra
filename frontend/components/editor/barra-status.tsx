"use client";

import { Circle } from "lucide-react";

import { cn } from "@/lib/utils";
import { useWorkspace } from "@/lib/workspace";

const tamanho = (b: number) => (b < 1024 * 1024 ? `${(b / 1024).toFixed(0)} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

export function BarraStatus() {
  const { arquivo, info, resultados, aplicando, processos, erroProcessos } = useWorkspace();
  const ok = resultados.filter((r) => r.status === "ok").length;
  const erros = resultados.filter((r) => r.status === "erro").length;
  const concluidos = ok + erros;

  return (
    <footer className="flex h-8 shrink-0 items-center gap-3 border-t bg-sidebar px-3 text-xs text-muted-foreground">
      {arquivo && info ? (
        <span className="min-w-0 truncate">
          <span className="text-foreground">{arquivo.name}</span>
          {" · "}{info.largura}×{info.altura} px · {info.tipo === "cinza" ? "cinza 8 bits" : "RGB 24 bits"} · {tamanho(arquivo.size)}
        </span>
      ) : (
        <span>Nenhuma imagem</span>
      )}

      <span className="ml-auto flex shrink-0 items-center gap-3 tabular-nums">
        {aplicando ? (
          <span>Processando {concluidos} de {resultados.length}…</span>
        ) : resultados.length > 0 ? (
          <span>
            {ok} resultado{ok === 1 ? "" : "s"}
            {erros > 0 && <span className="text-destructive"> · {erros} com erro</span>}
          </span>
        ) : null}
        <span className="flex items-center gap-1" title={erroProcessos ?? undefined}>
          <Circle className={cn("size-2 fill-current", erroProcessos ? "text-destructive" : processos ? "text-emerald-500" : "text-amber-500")} />
          {erroProcessos ? "Servidor offline" : processos ? "Servidor conectado" : "Conectando…"}
        </span>
      </span>
    </footer>
  );
}
