"use client";

import { Clock } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { catalogo, totalDisponiveis, totalProcessos } from "@/lib/catalogo";
import { cn } from "@/lib/utils";

export function Catalogo() {
  const [soDisponiveis, setSoDisponiveis] = useState(false);

  return (
    <section id="filtros" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-20 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight">Os filtros</h2>
          <dl className="mt-4 flex gap-8 text-sm">
            <div>
              <dt className="text-muted-foreground">Filtros disponíveis</dt>
              <dd className="text-2xl font-semibold">
                {totalDisponiveis}
                <span className="text-base text-muted-foreground"> / {totalProcessos}</span>
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Imagens aceitas</dt>
              <dd className="text-2xl font-semibold">Cinza · RGB</dd>
            </div>
          </dl>
        </div>
        <div className="inline-flex rounded-lg border p-0.5 text-sm" role="group" aria-label="Filtrar lista">
          {[
            { v: false, t: "Todos" },
            { v: true, t: "Disponíveis" },
          ].map((o) => (
            <button
              key={o.t}
              aria-pressed={soDisponiveis === o.v}
              onClick={() => setSoDisponiveis(o.v)}
              className={cn(
                "rounded-md px-3 py-1 transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                soDisponiveis === o.v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {o.t}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 space-y-10">
        {catalogo.map((grupo) => {
          const itens = soDisponiveis ? grupo.itens.filter((i) => i.miniatura) : grupo.itens;
          if (!itens.length) return null;
          return (
            <div key={grupo.nome}>
              <h3 className="mb-4 text-sm font-medium tracking-wide text-muted-foreground uppercase">{grupo.nome}</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {itens.map((item, i) => {
                  const pronto = Boolean(item.miniatura);
                  const corpo = (
                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{ delay: (i % 3) * 0.06, duration: 0.4 }}
                      whileHover={pronto ? { y: -3 } : undefined}
                      className={cn(
                        "flex h-full gap-4 rounded-xl border p-3 transition-colors",
                        pronto ? "bg-card hover:border-primary/50 hover:shadow-md" : "border-dashed bg-transparent opacity-70",
                      )}
                    >
                      {pronto ? (
                        <Image src={item.miniatura!} alt="" width={72} height={72} unoptimized className="size-[72px] shrink-0 rounded-lg object-cover" />
                      ) : (
                        <div className="grid size-[72px] shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                          <Clock className="size-5" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-medium">{item.nome}</h4>
                          {!pronto && <Badge variant="outline">Em breve</Badge>}
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{item.resumo}</p>
                      </div>
                    </motion.div>
                  );
                  return pronto ? (
                    <Link key={item.id} href="/app" className="rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
                      {corpo}
                    </Link>
                  ) : (
                    <div key={item.id}>{corpo}</div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
