import Link from "next/link";
import { Aperture } from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
        <Aperture className="size-4.5" />
      </span>
      <span className="text-lg">filtra</span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/70 backdrop-blur-lg">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <a href="#como-funciona" className="transition-colors hover:text-foreground">Como funciona</a>
          <a href="#filtros" className="transition-colors hover:text-foreground">Filtros</a>
          <a href="#recursos" className="transition-colors hover:text-foreground">Recursos</a>
        </nav>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Button render={<Link href="/app" />} nativeButton={false}>
            Abrir aplicação
          </Button>
        </div>
      </div>
    </header>
  );
}
