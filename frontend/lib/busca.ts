const semAcento = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Todas as palavras da busca precisam aparecer no texto, em qualquer ordem. Busca vazia combina com tudo. */
export function combina(texto: string, busca: string): boolean {
  const alvo = semAcento(texto);
  return semAcento(busca).split(/\s+/).every((palavra) => alvo.includes(palavra));
}
