"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

import { Comparador } from "@/components/home/comparador";
import { Button } from "@/components/ui/button";
import { totalDisponiveis, totalProcessos } from "@/lib/catalogo";

const entrada = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 h-[32rem] w-[60rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(color-mix(in_oklch,var(--foreground)_8%,transparent)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)] bg-[size:22px_22px]" />
      </div>
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        <div>
          <motion.span
            {...entrada(0)}
            className="inline-flex items-center gap-1.5 rounded-full border bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur"
          >
            <Sparkles className="size-3.5 text-primary" />
            Processamento digital de imagens · UFPB
          </motion.span>
          <motion.h1 {...entrada(0.08)} className="mt-5 text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Veja o que cada <span className="text-primary">filtro</span> faz com a sua imagem.
          </motion.h1>
          <motion.p {...entrada(0.16)} className="mt-5 max-w-xl text-lg text-muted-foreground text-pretty">
            Importe uma imagem PNG, escolha um ou vários filtros, ajuste os parâmetros e compare cada resultado com a
            original, lado a lado. Depois é só baixar ou compartilhar.
          </motion.p>
          <motion.div {...entrada(0.24)} className="mt-8 flex flex-wrap items-center gap-3">
            <Button size="lg" className="h-11 px-5 text-base" render={<Link href="/app" />} nativeButton={false}>
              Começar agora <ArrowRight className="size-4" />
            </Button>
            <Button size="lg" variant="outline" className="h-11 px-5 text-base" render={<a href="#como-funciona" />} nativeButton={false}>
              Como funciona
            </Button>
          </motion.div>
          <motion.dl {...entrada(0.32)} className="mt-10 flex gap-8 text-sm">
            <div>
              <dt className="text-muted-foreground">Filtros disponíveis</dt>
              <dd className="text-2xl font-semibold">{totalDisponiveis}<span className="text-base text-muted-foreground"> / {totalProcessos}</span></dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Imagens aceitas</dt>
              <dd className="text-2xl font-semibold">Cinza · RGB</dd>
            </div>
          </motion.dl>
        </div>
        <motion.div {...entrada(0.2)}>
          <Comparador />
        </motion.div>
      </div>
    </section>
  );
}
