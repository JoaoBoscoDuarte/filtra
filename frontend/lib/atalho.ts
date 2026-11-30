import { useSyncExternalStore } from "react";

const nada = () => () => {};

/** Formata um atalho de teclado como ⌘X no Mac e Ctrl+X nos demais (no servidor, Ctrl+X). */
export function useAtalho() {
  const mac = useSyncExternalStore(nada, () => /Mac|iPhone|iPad/.test(navigator.platform), () => false);
  return (tecla: string) => (mac ? `⌘${tecla}` : `Ctrl+${tecla}`);
}
