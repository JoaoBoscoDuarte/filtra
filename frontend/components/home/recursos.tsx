"use client";

import { Columns2, Layers, Moon, PackageOpen } from "lucide-react";
import { motion } from "motion/react";

const recursos = [
  { icone: Columns2, titulo: "Lado a lado", texto: "Original e resultado sempre juntos, com o tempo de processamento de cada filtro." },
  { icone: Layers, titulo: "Vários filtros de uma vez", texto: "Cada filtro roda sobre a imagem original e gera o seu resultado, numa lista fácil de percorrer." },
  { icone: PackageOpen, titulo: "Baixe do jeito que quiser", texto: "Um PNG, só os que você marcar ou todos num ZIP. Compartilhar também funciona." },
  { icone: Moon, titulo: "Tema claro e escuro", texto: "Segue o do seu sistema e dá para trocar a qualquer momento." },
];

export function Recursos() {
  return (
    <section id="recursos" className="scroll-mt-16 border-t bg-muted/30 py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="text-center text-3xl font-semibold tracking-tight">O que esperar</h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {recursos.map((r, i) => {
            const Icone = r.icone;
            return (
              <motion.div
                key={r.titulo}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.45 }}
                className="rounded-xl border bg-card p-5"
              >
                <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Icone className="size-5" />
                </span>
                <h3 className="mt-4 font-semibold">{r.titulo}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{r.texto}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
