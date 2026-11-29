"use client";

import { Columns2, Download, ImageUp, Play, SlidersHorizontal } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

const passos = [
  { icone: ImageUp, titulo: "Importe", texto: "Arraste um PNG ou escolha um arquivo. Detectamos se é cinza (8 bits) ou RGB (24 bits)." },
  { icone: SlidersHorizontal, titulo: "Escolha os filtros", texto: "Adicione um ou vários filtros. Os que não servem para o tipo da imagem ficam desabilitados." },
  { icone: Play, titulo: "Aplique", texto: "Ajuste os parâmetros de cada filtro e aplique todos de uma vez, cada um sobre a imagem original." },
  { icone: Columns2, titulo: "Compare", texto: "Original e resultado lado a lado, numa lista que você rola para ver cada geração." },
  { icone: Download, titulo: "Baixe ou compartilhe", texto: "Um PNG, os selecionados ou tudo num ZIP. Também dá para compartilhar direto." },
];

export function Roadmap() {
  const reduzir = useReducedMotion();
  const [ativo, setAtivo] = useState(0);

  useEffect(() => {
    if (reduzir) return;
    const t = setInterval(() => setAtivo((a) => (a + 1) % passos.length), 2600);
    return () => clearInterval(t);
  }, [reduzir]);

  return (
    <section id="como-funciona" className="scroll-mt-16 border-y bg-muted/30 py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight">Do arquivo ao resultado em cinco passos</h2>
          <p className="mt-3 text-muted-foreground">O caminho é sempre o mesmo, e a barra lateral da aplicação mostra em que ponto você está.</p>
        </div>

        <ol className="relative mt-14 grid gap-8 md:grid-cols-5 md:gap-4">
          <div aria-hidden className="absolute top-6 right-[10%] left-[10%] hidden h-0.5 bg-border md:block">
            <motion.div
              className="h-full origin-left bg-primary"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.4, ease: "easeInOut" }}
            />
          </div>
          {passos.map((p, i) => {
            const Icone = p.icone;
            const on = i === ativo;
            return (
              <motion.li
                key={p.titulo}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: i * 0.12, duration: 0.5 }}
                className="relative flex gap-4 md:flex-col md:items-center md:text-center"
                onMouseEnter={() => setAtivo(i)}
              >
                <motion.div
                  animate={{ scale: on ? 1.12 : 1 }}
                  className={cn(
                    "relative z-10 grid size-12 shrink-0 place-items-center rounded-full border-2 bg-background transition-colors duration-300",
                    on ? "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/30" : "text-muted-foreground",
                  )}
                >
                  <Icone className="size-5" />
                </motion.div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Passo {i + 1}</p>
                  <h3 className="font-semibold">{p.titulo}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{p.texto}</p>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
