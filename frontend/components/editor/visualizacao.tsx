"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";

import { cn } from "@/lib/utils";

const xadrez = "bg-[repeating-conic-gradient(var(--muted)_0%_25%,transparent_0%_50%)] bg-[length:16px_16px]";

/** Caixa que ocupa o maior espaço possível do pai mantendo a proporção da imagem. */
export function Encaixe({ largura, altura, children, className }: { largura: number; altura: number; children: ReactNode; className?: string }) {
  const estilo: CSSProperties = { width: `min(100cqw, calc(100cqh * ${largura / altura}))`, aspectRatio: `${largura} / ${altura}` };
  return (
    <div className="grid size-full min-h-0 min-w-0 place-items-center" style={{ containerType: "size" }}>
      <div className={cn("relative overflow-hidden rounded-sm shadow-sm ring-1 ring-border", xadrez, className)} style={estilo}>
        {children}
      </div>
    </div>
  );
}

export function Etiqueta({ children, lado }: { children: ReactNode; lado: "esquerda" | "direita" }) {
  return (
    <span className={cn("pointer-events-none absolute top-2 rounded bg-background/85 px-1.5 py-0.5 text-xs font-medium backdrop-blur", lado === "esquerda" ? "left-2" : "right-2")}>
      {children}
    </span>
  );
}

export function Img({ src, alt }: { src: string; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} draggable={false} className="absolute inset-0 size-full object-contain select-none" />;
}

/** Antes/depois com divisória arrastável (mouse, toque ou setas do teclado). */
export function Comparador({ original, resultado, titulo, largura, altura, rotuloOriginal = "Original" }: { original: string; resultado: string; titulo: string; largura: number; altura: number; rotuloOriginal?: string }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50);

  const moverPara = (clientX: number) => {
    const r = caixa.current?.getBoundingClientRect();
    if (r) setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <Encaixe largura={largura} altura={altura} className="touch-none">
      <div
        ref={caixa}
        className="absolute inset-0 cursor-ew-resize"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          moverPara(e.clientX);
        }}
        onPointerMove={(e) => e.buttons && moverPara(e.clientX)}
      >
        <Img src={original} alt={rotuloOriginal} />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Img src={resultado} alt={`Resultado: ${titulo}`} />
        </div>
        <Etiqueta lado="esquerda">{titulo}</Etiqueta>
        <Etiqueta lado="direita">{rotuloOriginal}</Etiqueta>
        <div className="absolute inset-y-0 w-px bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.3)]" style={{ left: `${pos}%` }}>
          <div
            role="slider"
            tabIndex={0}
            aria-label="Posição da divisória entre resultado e original"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pos)}
            className="absolute top-1/2 left-1/2 grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-xs font-bold text-zinc-700 shadow-md outline-none focus-visible:ring-4 focus-visible:ring-ring/50"
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              e.preventDefault();
              e.stopPropagation(); // as setas não trocam de resultado enquanto a divisória tem foco
              setPos((p) => Math.min(100, Math.max(0, p + (e.key === "ArrowLeft" ? -5 : 5))));
            }}
          >
            ⇄
          </div>
        </div>
      </div>
    </Encaixe>
  );
}

