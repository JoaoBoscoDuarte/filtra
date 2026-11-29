"use client";

import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";

import { Comparador } from "@/components/home/comparador";
import { LinkButton } from "@/components/link-button";

const entrada = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

export function Hero() {
  return (
    <section>
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-28">
        <div>
          <motion.h1 {...entrada(0)} className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Veja o que cada <span className="text-primary">filtro</span> faz com a sua imagem.
          </motion.h1>
          <motion.p {...entrada(0.08)} className="mt-5 max-w-xl text-lg text-muted-foreground text-pretty">
            Importe uma imagem PNG, escolha um ou vários filtros, ajuste os parâmetros e compare cada resultado com a
            original, lado a lado. Depois é só baixar ou compartilhar.
          </motion.p>
          <motion.div {...entrada(0.16)} className="mt-8 flex flex-wrap items-center gap-3">
            <LinkButton href="/app" size="lg" className="h-11 px-5 text-base">
              Começar agora <ArrowRight className="size-4" />
            </LinkButton>
            <LinkButton href="#como-funciona" size="lg" variant="outline" className="h-11 px-5 text-base">
              Como funciona
            </LinkButton>
          </motion.div>
        </div>
        <motion.div {...entrada(0.2)}>
          <Comparador />
        </motion.div>
      </div>
    </section>
  );
}
