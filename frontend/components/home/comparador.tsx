"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const exemplos = [
  { id: "limiarizacao", nome: "Limiarização", arquivo: "limiarizacao_resultado", legenda: "k = 110" },
  { id: "log", nome: "Logarítmica", arquivo: "transformacao_log_resultado", legenda: "c = 45,99" },
  { id: "potencia", nome: "Potência", arquivo: "transformacao_potencia_resultado", legenda: "γ = 0,5" },
  { id: "hsv", nome: "HSV · saturação", arquivo: "hsv_componentes_S", legenda: "canal S" },
  { id: "rgb", nome: "RGB · vermelho", arquivo: "rgb_componentes_R", legenda: "canal R" },
];

/** Slider antes/depois: arraste, use as setas do teclado ou deixe a varredura automática rodar. */
export function Comparador() {
  const [atual, setAtual] = useState(exemplos[0]);
  const reduzir = useReducedMotion();
  const caixa = useRef<HTMLDivElement>(null);
  const pos = useMotionValue(50); // % da largura onde fica a divisória
  const clip = useTransform(pos, (v) => `inset(0 ${100 - v}% 0 0)`);
  const esquerda = useTransform(pos, (v) => `${v}%`);
  const [valor, setValor] = useState(50);
  const [manual, setManual] = useState(false);

  useEffect(() => pos.on("change", (v) => setValor(Math.round(v))), [pos]);

  // varredura automática até o usuário interagir
  useEffect(() => {
    if (manual || reduzir) return;
    const anim = animate(pos, [50, 12, 88, 50], { duration: 7, ease: "easeInOut", repeat: Infinity });
    return () => anim.stop();
  }, [manual, reduzir, pos]);

  const moverPara = (clientX: number) => {
    const r = caixa.current?.getBoundingClientRect();
    if (!r) return;
    setManual(true);
    pos.set(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <div className="w-full">
      <div
        ref={caixa}
        className="relative aspect-square w-full touch-none overflow-hidden rounded-2xl border bg-muted shadow-2xl shadow-primary/10 select-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          moverPara(e.clientX);
        }}
        onPointerMove={(e) => e.buttons && moverPara(e.clientX)}
      >
        <Image src="/exemplos/original.png" alt="Imagem original" fill unoptimized priority className="object-cover" draggable={false} />
        <motion.div className="absolute inset-0" style={{ clipPath: clip }}>
          <Image
            key={atual.id}
            src={`/exemplos/${atual.arquivo}.png`}
            alt={`Resultado: ${atual.nome}`}
            fill
            unoptimized
            className="object-cover"
            draggable={false}
          />
        </motion.div>

        <span className="absolute top-3 left-3 rounded-full bg-background/80 px-2.5 py-1 text-xs font-medium backdrop-blur">
          {atual.nome} · {atual.legenda}
        </span>
        <span className="absolute top-3 right-3 rounded-full bg-background/80 px-2.5 py-1 text-xs font-medium backdrop-blur">
          Original
        </span>

        <motion.div className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.25)]" style={{ left: esquerda }}>
          <div
            role="slider"
            tabIndex={0}
            aria-label="Comparar original e resultado"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={valor}
            className="absolute top-1/2 left-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full bg-white text-xs font-bold text-zinc-700 shadow-lg ring-primary/40 outline-none focus-visible:ring-4"
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              e.preventDefault();
              setManual(true);
              pos.set(Math.min(100, Math.max(0, pos.get() + (e.key === "ArrowLeft" ? -5 : 5))));
            }}
          >
            ⇄
          </div>
        </motion.div>
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Exemplos de filtros">
        {exemplos.map((ex) => (
          <button
            key={ex.id}
            role="tab"
            aria-selected={ex.id === atual.id}
            onClick={() => setAtual(ex)}
            className={cn(
              "rounded-full border px-3 py-1 text-sm transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
              ex.id === atual.id
                ? "border-primary bg-primary text-primary-foreground"
                : "text-muted-foreground hover:border-primary/50 hover:text-foreground",
            )}
          >
            {ex.nome}
          </button>
        ))}
      </div>
    </div>
  );
}
