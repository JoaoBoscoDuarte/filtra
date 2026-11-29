import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/site-header";
import { Button } from "@/components/ui/button";

export function Chamada() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6">
        <h2 className="text-3xl font-semibold tracking-tight text-balance">Pronto para testar uma imagem?</h2>
        <p className="mx-auto mt-3 max-w-lg text-muted-foreground">Leva menos de um minuto para ver o primeiro resultado.</p>
        <Button size="lg" className="mt-8 h-11 px-6 text-base" render={<Link href="/app" />} nativeButton={false}>
          Abrir a aplicação <ArrowRight className="size-4" />
        </Button>
      </section>
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm text-muted-foreground sm:px-6">
          <Logo />
          <p>Projeto da disciplina de Introdução ao Processamento Digital de Imagens · UFPB</p>
        </div>
      </footer>
    </>
  );
}
