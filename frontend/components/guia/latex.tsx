import katex from "katex";
import "katex/dist/katex.min.css";

function render(tex: string, display: boolean) {
  return katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: "ignore" });
}

/** Fórmula em LaTeX. Os textos vêm de lib/explicacoes.ts (estáticos), nunca de entrada do usuário. */
export function Formula({ tex }: { tex: string }) {
  return <div className="overflow-x-auto py-1 text-base" dangerouslySetInnerHTML={{ __html: render(tex, true) }} />;
}

/** Texto com matemática no meio: os trechos entre $…$ viram LaTeX. */
export function TextoMath({ texto }: { texto: string }) {
  return (
    <>
      {texto.split("$").map((parte, i) =>
        i % 2 ? <span key={i} dangerouslySetInnerHTML={{ __html: render(parte, false) }} /> : parte,
      )}
    </>
  );
}
