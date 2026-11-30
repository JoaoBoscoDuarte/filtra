import type { TipoImagem } from "@/lib/api";

/**
 * Imagens de teste em /testes (geradas por `make imagens-teste`). Cada uma diz o que esperar de
 * cada filtro, para conferir na tela se o resultado bate com a teoria.
 */
export type Observacao = { processoId: string; params?: Record<string, number>; esperado: string };

export type CategoriaTeste = "sintetica" | "variacao" | "classica";

export const categoriasTeste: { id: CategoriaTeste; titulo: string; descricao: string }[] = [
  { id: "sintetica", titulo: "Sintéticas", descricao: "Feitas para o teste: o resultado de cada filtro é conhecido pixel a pixel." },
  { id: "variacao", titulo: "Variações da foto de exemplo", descricao: "A mesma foto escura, lavada e em cinza." },
  { id: "classica", titulo: "Fotos clássicas de PDI", descricao: "Imagens reais usadas em livros e cursos (via scikit-image)." },
];

export type ImagemTeste = {
  id: string;
  categoria: CategoriaTeste;
  /** origem e licença, para fotos de terceiros */
  credito?: string;
  nome: string;
  tipo: TipoImagem;
  descricao: string;
  observar: Observacao[];
};

export const imagensTeste: ImagemTeste[] = [
  {
    id: "rampa_cinza",
    categoria: "sintetica",
    nome: "Rampa de cinza",
    tipo: "cinza",
    descricao: "Cada coluna tem uma intensidade, de 0 (esquerda) a 255 (direita). Serve para ver a curva de cada transformação.",
    observar: [
      { processoId: "limiarizacao", params: { k: 128 }, esperado: "Metade esquerda preta e metade direita branca, com a divisa exatamente no meio. Mudar k move a divisa: ela fica na fração k/255 da largura." },
      { processoId: "transformacao_log", esperado: "A rampa clareia rápido no começo: um quarto da largura (r = 64) já vira ≈ 192. A direita quase não muda." },
      { processoId: "transformacao_potencia", params: { gama: 0.5 }, esperado: "Clareia: o ponto r = 64 vira 128. Com γ = 2 escurece: o meio (128) vira 64." },
    ],
  },
  {
    id: "degraus_cinza",
    categoria: "sintetica",
    nome: "Degraus de cinza",
    tipo: "cinza",
    descricao: "16 faixas de 0 a 255, de 17 em 17. Mais fácil de contar quantas faixas mudam.",
    observar: [
      { processoId: "limiarizacao", params: { k: 128 }, esperado: "As 8 primeiras faixas (0 a 119) ficam pretas e as 8 últimas (136 a 255) brancas." },
      { processoId: "transformacao_log", esperado: "As faixas escuras ficam bem distintas entre si; as claras quase se fundem." },
      { processoId: "transformacao_potencia", params: { gama: 2 }, esperado: "O contrário do log: as faixas escuras se fundem no preto e as claras ficam distintas." },
    ],
  },
  {
    id: "barras_cor",
    categoria: "sintetica",
    nome: "Barras de cor",
    tipo: "rgb",
    descricao: "Branco, amarelo, ciano, verde, magenta, vermelho, azul e preto, todos puros. Cada canal tem valor 0 ou 255.",
    observar: [
      { processoId: "rgb_componentes", esperado: "R: claro em branco, amarelo, magenta e vermelho. G: claro nas 4 primeiras barras. B: alterna claro e escuro (branco, ciano, magenta, azul)." },
      { processoId: "hsv_componentes", esperado: "S: preto só no branco e no preto (não têm cor). V: tudo branco, menos a barra preta. H: um cinza diferente para cada cor; vermelho, branco e preto ficam em 0." },
      { processoId: "limiarizacao", esperado: "Nada muda para qualquer k entre 0 e 254: os canais já são só 0 ou 255." },
    ],
  },
  {
    id: "roda_cores",
    categoria: "sintetica",
    nome: "Roda de cores",
    tipo: "rgb",
    descricao: "O matiz gira com o ângulo e a saturação cresce do centro (branco) até a borda (cor pura).",
    observar: [
      { processoId: "hsv_componentes", esperado: "H: um degradê que gira em volta do centro, com um salto do branco para o preto no vermelho (0° = 360°). S: um disco que vai de preto no centro a branco na borda. V: todo branco." },
      { processoId: "rgb_componentes", esperado: "Cada canal é claro no terço da roda da sua cor: R à direita, G em cima à esquerda, B embaixo." },
    ],
  },
  {
    id: "objeto_fundo_cinza",
    categoria: "sintetica",
    nome: "Objeto e fundo",
    tipo: "cinza",
    descricao: "Um círculo claro (≈ 180) sobre fundo escuro (≈ 60), com ruído. O histograma tem dois picos bem separados.",
    observar: [
      { processoId: "limiarizacao", params: { k: 120 }, esperado: "Círculo inteiro branco e fundo inteiro preto, sem pontos soltos. Com k perto de 60 ou de 180 aparecem pontos de ruído." },
    ],
  },
  {
    id: "documento_cinza",
    categoria: "sintetica",
    nome: "Documento com sombra",
    tipo: "cinza",
    descricao: "Texto sobre papel que escurece da esquerda para a direita. O texto da esquerda é mais claro que o papel da direita.",
    observar: [
      { processoId: "limiarizacao", esperado: "Nenhum k funciona na folha inteira: se o papel da direita fica branco, o texto da esquerda some; se o texto aparece, a direita vira preto. É o limite de um limiar global." },
    ],
  },
  {
    id: "foto_escura",
    categoria: "variacao",
    nome: "Foto escura",
    tipo: "rgb",
    descricao: "A foto de exemplo com os tons comprimidos em 0–63.",
    observar: [
      { processoId: "transformacao_log", esperado: "A foto reaparece com brilho próximo do normal: a média sobe de ≈ 39 para ≈ 156." },
      { processoId: "transformacao_potencia", params: { gama: 0.4 }, esperado: "Também recupera a foto, mas de forma mais suave que o log." },
    ],
  },
  {
    id: "foto_lavada",
    categoria: "variacao",
    nome: "Foto lavada",
    tipo: "rgb",
    descricao: "A foto de exemplo com os tons comprimidos em 160–255, sem contraste.",
    observar: [
      { processoId: "transformacao_potencia", params: { gama: 3 }, esperado: "O contraste volta: os tons passam a ir de ≈ 63 a 255." },
      { processoId: "transformacao_log", esperado: "Piora: comprime ainda mais os tons claros." },
    ],
  },
  {
    id: "foto_cinza",
    categoria: "variacao",
    nome: "Foto em cinza",
    tipo: "cinza",
    descricao: "A foto de exemplo em escala de cinza (8 bits), para testar os filtros no caminho de um canal só.",
    observar: [
      { processoId: "limiarizacao", esperado: "Silhueta em preto e branco; mude k para ver quais regiões entram ou saem." },
      { processoId: "rgb_componentes", esperado: "Fica desabilitado na biblioteca: só funciona com imagens coloridas." },
    ],
  },
  {
    id: "classica_cameraman",
    categoria: "classica",
    credito: "CC0, fotografia de Lav Varshney",
    nome: "Cameraman",
    tipo: "cinza",
    descricao: "Fotógrafo com tripé contra o céu. Tem áreas muito escuras (casaco) e muito claras (céu), com média ≈ 129.",
    observar: [
      { processoId: "limiarizacao", params: { k: 102 }, esperado: "Silhueta limpa: fotógrafo e tripé pretos, céu branco. 102 é o limiar de Otsu desta imagem, o que melhor separa os dois picos do histograma." },
      { processoId: "transformacao_log", esperado: "O casaco escuro ganha detalhes, mas o céu e o chão estouram para quase branco: a média vai de ≈ 129 para ≈ 209." },
      { processoId: "transformacao_potencia", params: { gama: 2 }, esperado: "Escurece (média ≈ 87): o céu ganha textura e o casaco vira quase preto." },
    ],
  },
  {
    id: "classica_moedas",
    categoria: "classica",
    credito: "Brooklyn Museum, sem restrições de direitos conhecidas",
    nome: "Moedas",
    tipo: "cinza",
    descricao: "24 moedas claras sobre fundo escuro. O fundo é mais claro no canto superior esquerdo.",
    observar: [
      { processoId: "limiarizacao", params: { k: 107 }, esperado: "As moedas viram manchas brancas, mas o canto superior esquerdo do fundo, mais iluminado, também fica branco e se junta às moedas de cima. Com k = 80 essa área cresce; com k maior as moedas começam a ganhar buracos pretos. É a iluminação desigual limitando o limiar global (107 é o limiar de Otsu)." },
      { processoId: "transformacao_potencia", params: { gama: 0.5 }, esperado: "O fundo escuro clareia e mostra a textura do tecido; as moedas quase não mudam." },
    ],
  },
  {
    id: "classica_texto",
    categoria: "classica",
    credito: "Wikipedia (File:Corner.png), domínio público",
    nome: "Texto à mão",
    tipo: "cinza",
    descricao: "Fórmulas escritas a lápis em papel pautado, fotografado de lado. Pouco contraste (tons de 10 a 197).",
    observar: [
      { processoId: "limiarizacao", params: { k: 110 }, esperado: "A escrita fica preta, mas as sombras do papel e as linhas da pauta também viram preto em algumas regiões: a luz não é uniforme." },
      { processoId: "transformacao_potencia", params: { gama: 2 }, esperado: "O papel escurece menos que o lápis, então a escrita fica mais destacada." },
    ],
  },
  {
    id: "classica_astronauta",
    categoria: "classica",
    credito: "NASA Great Images, domínio público",
    nome: "Astronauta",
    tipo: "rgb",
    descricao: "Retrato da astronauta Eileen Collins de traje laranja, com a bandeira dos EUA à esquerda e uma maquete do ônibus espacial sobre fundo cinza claro.",
    observar: [
      { processoId: "rgb_componentes", esperado: "R: o traje laranja e as listras vermelhas da bandeira ficam claros. B: o traje fica escuro e o canto azul da bandeira fica claro. O fundo cinza é claro nos três canais." },
      { processoId: "hsv_componentes", esperado: "S: traje e listras vermelhas bem claros (cores vivas); fundo cinza, faixas brancas e maquete ficam escuros. H: o laranja do traje fica escuro (perto de 0°) e o azul da bandeira bem claro (≈ 250°)." },
    ],
  },
  {
    id: "classica_cafe",
    categoria: "classica",
    credito: "CC0, fotografia de Rachel Michetti",
    nome: "Café",
    tipo: "rgb",
    descricao: "Xícara vermelha com café sobre pires vermelho e mesa de madeira. Cores quentes e muito saturadas.",
    observar: [
      { processoId: "rgb_componentes", esperado: "R é o canal mais claro (média ≈ 159) e B o mais escuro (≈ 51): a cena é quase toda vermelha e amarela." },
      { processoId: "hsv_componentes", esperado: "S bem clara quase toda (média ≈ 185); a borda branca da xícara e a colher ficam escuras em S. H fica escuro quase todo, porque os tons estão perto do vermelho (0°)." },
    ],
  },
  {
    id: "classica_gato",
    categoria: "classica",
    credito: "CC0, fotografia de Stefan van der Walt",
    nome: "Gato rajado",
    tipo: "rgb",
    descricao: "Gato rajado de olhos verdes e nariz rosado. Bom para ver textura (pelos) nos canais.",
    observar: [
      { processoId: "rgb_componentes", esperado: "Os olhos verdes ficam mais claros em G do que em B; o nariz rosado é bem mais claro em R do que em G e B. As listras escuras do pelo aparecem nos três canais." },
      { processoId: "limiarizacao", params: { k: 128 }, esperado: "Em cores, cada canal é limiarizado à parte: a foto vira manchas de no máximo 8 cores puras (preto, branco, vermelho, amarelo…)." },
    ],
  },
];

const simbolo: Record<string, string> = { gama: "γ" };

/** "k = 128", "γ = 0,5"… */
export const rotuloParamsTeste = (params: Record<string, number>) =>
  Object.entries(params)
    .map(([k, v]) => `${simbolo[k] ?? k} = ${v.toLocaleString("pt-BR")}`)
    .join(", ");

export const urlTeste = (id: string) => `/testes/${id}.png`;
