"use client";

import { UploadCloud } from "lucide-react";
import { useEffect, useState, type DragEvent } from "react";
import { toast } from "sonner";

import { BarraStatus } from "@/components/editor/barra-status";
import { Biblioteca, TrilhoBiblioteca } from "@/components/editor/biblioteca";
import { Canvas } from "@/components/editor/canvas";
import { EditorProvider, useEditor } from "@/components/editor/editor-context";
import { FaixaResultados } from "@/components/editor/faixa-resultados";
import { Inspetor } from "@/components/editor/inspetor";
import { MenuBar } from "@/components/editor/menu-bar";
import { DialogoExplicacao } from "@/components/guia/dialogo-explicacao";
import { TelaInicio } from "@/components/inicio/tela-inicio";
import { GaleriaTestes } from "@/components/testes/galeria-testes";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useWorkspace, WorkspaceProvider } from "@/lib/workspace";

export function Editor() {
  return (
    <WorkspaceProvider>
      <EditorProvider>
        <Janela />
      </EditorProvider>
    </WorkspaceProvider>
  );
}

const digitando = (alvo: EventTarget | null) =>
  alvo instanceof HTMLElement && (alvo.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(alvo.tagName) || alvo.getAttribute("role") === "slider");

function useAtalhos() {
  const w = useWorkspace();
  const e = useEditor();
  const { abrirArquivo, aplicar, foco, focar, tela, alternarBiblioteca } = e;
  const podeAplicar = !!w.arquivo && w.filtros.length > 0 && !w.aplicando && !w.erroSequencia;
  const total = w.resultados.length;

  useEffect(() => {
    const aoTeclar = (ev: KeyboardEvent) => {
      const mod = ev.ctrlKey || ev.metaKey;
      if (mod && ev.key.toLowerCase() === "o") {
        ev.preventDefault();
        abrirArquivo();
      } else if (mod && ev.key.toLowerCase() === "b") {
        ev.preventDefault();
        alternarBiblioteca();
      } else if (mod && ev.key === "Enter") {
        ev.preventDefault();
        if (podeAplicar) aplicar();
      } else if (tela === "editor" && !mod && !digitando(ev.target) && (ev.key === "ArrowLeft" || ev.key === "ArrowRight") && total > 0) {
        ev.preventDefault();
        const prox = foco + (ev.key === "ArrowLeft" ? -1 : 1);
        focar(Math.min(total - 1, Math.max(-1, prox)));
      }
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [abrirArquivo, aplicar, podeAplicar, foco, focar, total, tela, alternarBiblioteca]);
}

function Janela() {
  const w = useWorkspace();
  const e = useEditor();
  const [arrastando, setArrastando] = useState(false);
  useAtalhos();

  const temArquivos = (ev: DragEvent) => ev.dataTransfer.types.includes("Files");
  const soltar = (ev: DragEvent) => {
    if (!temArquivos(ev)) return;
    ev.preventDefault();
    setArrastando(false);
    const arquivos = ev.dataTransfer.files;
    if (arquivos.length > 1) toast.info("Use uma imagem por vez. Abrindo a primeira.");
    if (arquivos[0]) void e.abrir(arquivos[0]);
  };

  return (
    <div
      className="relative flex h-dvh flex-col overflow-hidden bg-background text-sm"
      onDragOver={(ev) => temArquivos(ev) && (ev.preventDefault(), setArrastando(true))}
      onDragLeave={(ev) => !ev.currentTarget.contains(ev.relatedTarget as Node | null) && setArrastando(false)}
      onDrop={soltar}
    >
      <MenuBar />

      {e.tela === "inicio" ? (
        <TelaInicio />
      ) : (
      <div className="flex min-h-0 flex-1">
        <aside
          aria-label="Biblioteca de filtros"
          className={cn("hidden shrink-0 flex-col border-r bg-sidebar transition-[width] duration-200 lg:flex", e.bibliotecaRecolhida ? "w-14" : "w-80")}
        >
          {e.bibliotecaRecolhida ? <TrilhoBiblioteca /> : <Biblioteca recolhivel />}
        </aside>

        <main className="flex min-w-0 flex-1 flex-col">
          <Canvas />
          {w.arquivo && <FaixaResultados />}
        </main>

        <aside aria-label="Filtros e parâmetros" className="hidden w-88 shrink-0 flex-col border-l bg-sidebar lg:flex">
          <Inspetor />
        </aside>
      </div>
      )}

      <BarraStatus />

      {/* gavetas para telas estreitas */}
      <Sheet open={e.painel === "biblioteca"} onOpenChange={(o) => !o && e.setPainel(null)}>
        <SheetContent side="left" className="w-80 gap-0 p-0">
          <SheetTitle className="sr-only">Biblioteca de filtros</SheetTitle>
          <div className="flex min-h-0 flex-1 flex-col pt-2">
            <Biblioteca />
          </div>
        </SheetContent>
      </Sheet>
      <Sheet open={e.painel === "inspetor"} onOpenChange={(o) => !o && e.setPainel(null)}>
        <SheetContent side="right" className="w-88 gap-0 p-0">
          <SheetTitle className="sr-only">Filtros e parâmetros</SheetTitle>
          <div className="flex min-h-0 flex-1 flex-col pt-10">
            <Inspetor />
          </div>
        </SheetContent>
      </Sheet>

      <DialogoExplicacao />
      <GaleriaTestes />

      {arrastando && (
        <div className="pointer-events-none absolute inset-2 z-50 grid place-items-center rounded-xl border-2 border-dashed border-destaque bg-primary/15 backdrop-blur-sm">
          <p className="flex items-center gap-2 font-medium"><UploadCloud className="size-5 text-destaque" /> Solte para abrir a imagem</p>
        </div>
      )}
    </div>
  );
}
