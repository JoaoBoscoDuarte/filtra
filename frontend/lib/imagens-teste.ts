import type { TipoImagem } from "@/lib/api";
import { SIMBOLOS_PARAMETROS } from "@/lib/workspace";

/**
 * Imagens de teste em /testes (geradas por `make imagens-teste`). Cada uma diz o que esperar de
 * cada filtro, para conferir na tela se o resultado bate com a teoria.
 */
export type Observacao = { processoId: string; params?: Record<string, number | string>; esperado: string };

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
      { processoId: "fatiamento_intensidade", params: { a: 64, b: 191, fundo: "zerar" }, esperado: "Uma faixa branca bem no meio, do quarto até três quartos da largura (intensidades 64 a 191), com preto dos dois lados. Com o fundo preservado, os lados continuam em degradê." },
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
      { processoId: "media_gaussiana", params: { sigma: 3, janela: 19 }, esperado: "As divisas entre faixas viram rampas suaves de ≈ 12 px; o centro de cada faixa mantém o valor." },
      { processoId: "filtro_mediana", params: { janela: 5 }, esperado: "Nada muda: a mediana preserva bordas retas entre regiões uniformes." },
      { processoId: "fatiamento_intensidade", params: { a: 100, b: 180 }, esperado: "As 5 faixas de 102 a 170 viram branco e as outras 11 ficam como estavam (fundo preservado). Com o fundo zerado, só restam preto e branco." },
      { processoId: "gradiente_sobel", params: { janela: 3 }, esperado: "15 linhas verticais com o mesmo brilho, uma em cada divisa (todas têm o mesmo salto, de 17 níveis), cada uma com 2 px de largura. O interior das faixas fica preto." },
      { processoId: "mascara_agucamento", params: { ganho: 1, janela: 5 }, esperado: "Cada divisa ganha um sobressinal: o lado escuro fica mais escuro e o claro mais claro. No meio das faixas nada muda." },
      { processoId: "mediana_adaptativa", params: { janela_maxima: 7 }, esperado: "Nada muda: bordas retas entre regiões uniformes não são ruído." },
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
    id: "pontos_quadrados_cinza",
    categoria: "sintetica",
    nome: "Pontos e quadrados",
    tipo: "cinza",
    descricao: "Quadrados brancos de 1, 3, 5 e 9 px e uma linha de 1 px sobre fundo preto. Com janela 3 o resultado de cada filtro é exato.",
    observar: [
      { processoId: "filtro_mediana", params: { janela: 3 }, esperado: "O ponto de 1 px e a linha somem; os quadrados de 3, 5 e 9 px ficam, só perdendo os cantos. Com janela 5 some também o de 3 px." },
      { processoId: "filtro_minimo", params: { janela: 3 }, esperado: "O ponto e a linha somem e cada quadrado encolhe 1 px por lado: 9 → 7, 5 → 3, 3 → 1." },
      { processoId: "filtro_maximo", params: { janela: 3 }, esperado: "Tudo cresce 1 px por lado: o ponto vira 3 × 3, os quadrados viram 5, 7 e 11 px e a linha fica com 3 px de espessura." },
      { processoId: "media_gaussiana", params: { sigma: 1, janela: 7 }, esperado: "Cada forma vira uma mancha difusa; o ponto de 1 px quase desaparece (fica cinza bem escuro), porque sua energia se espalha pela janela." },
      { processoId: "mediana_adaptativa", params: { janela_maxima: 3 }, esperado: "Igual à mediana 3 × 3: o ponto de 1 px e a linha somem (são tratados como impulsos) e os quadrados de 3, 5 e 9 px ficam sem os cantos. Os pixels brancos caem de 292 para 103." },
    ],
  },
  {
    id: "quadrado_bordas_cinza",
    categoria: "sintetica",
    nome: "Quadrado com bordas",
    tipo: "cinza",
    descricao: "Um quadrado de 48 px com intensidade 200 sobre fundo 60, sem ruído. As bordas retas e os cantos têm resposta exata para Sobel, Laplaciano e aguçamento.",
    observar: [
      { processoId: "gradiente_sobel", params: { janela: 3 }, esperado: "Um contorno claro de 2 px de largura nos 4 lados (brilho ≈ 240) e preto no resto. O canto de dentro é o ponto mais forte (255) e o de fora o mais fraco (≈ 85). Nas abas Gx e Gy aparecem só as bordas verticais e só as horizontais." },
      { processoId: "realce_laplaciano", params: { ganho: 1, janela: 3 }, esperado: "A borda 60 | 200 vira um halo: o lado de fora vai a 0 (preto) e o de dentro a 255 (branco), exagerando o contraste. Com c = 0,1 não satura: ≈ 18 fora e ≈ 242 dentro. Na aba Laplaciano ajustado aparece um par de linhas, claro fora e escuro dentro, sobre cinza médio." },
      { processoId: "mascara_agucamento", params: { ganho: 1, janela: 5 }, esperado: "Sobressinal nas bordas: o fundo cai para ≈ 16 logo antes da borda e o quadrado sobe para ≈ 244 logo depois. Com k = 3 o fundo chega a 0 e o quadrado a 255. Longe das bordas nada muda; a aba Máscara mostra só os detalhes." },
    ],
  },
  {
    id: "listras_frequencias_cinza",
    categoria: "sintetica",
    nome: "Listras de três frequências",
    tipo: "cinza",
    descricao: "Três faixas de listras verticais com períodos de 32, 8 e 3 px (de cima para baixo), todas com o mesmo contraste.",
    observar: [
      { processoId: "passa_baixa_gaussiano", params: { corte: 40 }, esperado: "As listras de cima continuam quase iguais, as do meio quase somem e as de baixo viram cinza liso. Com D₀ = 150 as do meio voltam e só as de baixo enfraquecem." },
      { processoId: "passa_alta_gaussiano", params: { corte: 40 }, esperado: "O contrário: as listras de cima quase somem (viram cinza) e as do meio e de baixo continuam." },
      { processoId: "passa_alta_butterworth", params: { corte: 150, ordem: 4 }, esperado: "Só as listras finas (3 px) sobrevivem; as de 32 e 8 px viram cinza liso." },
      { processoId: "passa_baixa_butterworth", params: { corte: 40, ordem: 2 }, esperado: "Parecido com o gaussiano de mesmo D₀: mantém as listras largas e apaga as finas. Na aba Espectro, cada faixa aparece como linhas verticais claras, mais longe do centro quanto mais finas as listras; em Espectro × H só a linha mais próxima do centro continua forte." },
    ],
  },
  {
    id: "objeto_sal_pimenta_cinza",
    categoria: "sintetica",
    nome: "Objeto com sal e pimenta",
    tipo: "cinza",
    descricao: "O círculo sobre fundo, sem o ruído gaussiano, com 10 % dos pixels virando branco ou preto.",
    observar: [
      { processoId: "filtro_mediana", params: { janela: 3 }, esperado: "O ruído praticamente some: os pixels errados caem de 10 % para menos de 0,1 %, e a borda do círculo continua nítida." },
      { processoId: "filtro_minimo", params: { janela: 3 }, esperado: "O sal some, mas cada ponto de pimenta vira um quadrado preto: cerca de 37 % da imagem fica preta. Mostra por que o mínimo não serve para sal e pimenta." },
      { processoId: "filtro_maximo", params: { janela: 3 }, esperado: "O contrário: a pimenta some e o sal se espalha em quadrados brancos (≈ 37 % da imagem)." },
      { processoId: "media_gaussiana", params: { sigma: 1, janela: 7 }, esperado: "Os impulsos viram manchas cinza borradas em vez de sumir: a média é influenciada pelos valores extremos." },
      { processoId: "mediana_adaptativa", params: { janela_maxima: 7 }, esperado: "Resultado quase igual ao da mediana 3 × 3 (≈ 0,08 % de pixels errados): com ruído leve a adaptativa não ganha da mediana comum. Veja a versão com ruído denso." },
    ],
  },
  {
    id: "objeto_sal_pimenta_denso_cinza",
    categoria: "sintetica",
    nome: "Objeto com sal e pimenta denso",
    tipo: "cinza",
    descricao: "O círculo sobre fundo com 40 % dos pixels virando branco ou preto: é onde a mediana comum começa a falhar.",
    observar: [
      { processoId: "filtro_mediana", params: { janela: 3 }, esperado: "Sobram ≈ 4 % de pixels errados: com tanto ruído, a janela 3 × 3 muitas vezes tem impulsos em mais da metade das posições." },
      { processoId: "mediana_adaptativa", params: { janela_maxima: 7 }, esperado: "Limpa quase tudo: só ≈ 0,3 % dos pixels continuam errados e a borda do círculo fica nítida. A janela só cresce onde o ruído exige." },
      { processoId: "mediana_adaptativa", params: { janela_maxima: 3 }, esperado: "Com Smax = 3 a janela não pode crescer e o resultado é o da mediana 3 × 3 (≈ 4 % errados): o ganho vem do crescimento da janela." },
    ],
  },
  {
    id: "objeto_ruido_gaussiano_cinza",
    categoria: "sintetica",
    nome: "Objeto com ruído gaussiano",
    tipo: "cinza",
    descricao: "O círculo sobre fundo com ruído gaussiano de σ = 25: o fundo, que deveria ser liso, varia ≈ 25 níveis.",
    observar: [
      { processoId: "media_gaussiana", params: { sigma: 1, janela: 7 }, esperado: "O granulado diminui bem: o desvio do fundo cai de ≈ 25 para ≈ 7. Com σ = 2 (janela 13) cai para ≈ 3, mas a borda do círculo fica visivelmente borrada." },
      { processoId: "filtro_mediana", params: { janela: 3 }, esperado: "Reduz menos que a gaussiana neste ruído (desvio do fundo ≈ 11), mas mantém a borda mais nítida." },
      { processoId: "passa_baixa_gaussiano", params: { corte: 30 }, esperado: "Mesmo efeito da média gaussiana, só que feito na frequência: o granulado some e a borda borra. Na aba Espectro, o ruído aparece como um \"chuvisco\" espalhado longe do centro." },
      { processoId: "limiarizacao", params: { k: 120 }, esperado: "Sem filtrar, aparecem pontos soltos dentro e fora do círculo. Compare com a versão sem ruído (Objeto e fundo)." },
    ],
  },
  {
    id: "foto_escura",
    categoria: "variacao",
    nome: "Foto escura",
    tipo: "rgb",
    descricao: "A foto de exemplo com os tons comprimidos em 0–63.",
    observar: [
      { processoId: "transformacao_log", esperado: "A foto reaparece com brilho próximo do normal: a média sobe de ≈ 32 para ≈ 145." },
      { processoId: "transformacao_potencia", params: { gama: 0.4 }, esperado: "Também recupera a foto, mas de forma mais suave que o log." },
    ],
  },
  {
    id: "foto_lavada",
    categoria: "variacao",
    nome: "Foto lavada",
    tipo: "rgb",
    descricao: "A foto de exemplo com os tons comprimidos em 160–254, sem contraste.",
    observar: [
      { processoId: "transformacao_potencia", params: { gama: 3 }, esperado: "O contraste volta: os tons passam a ir de ≈ 63 a 252." },
      { processoId: "transformacao_log", esperado: "Piora: comprime ainda mais os tons claros." },
    ],
  },
  {
    id: "foto_cinza_baixo_contraste",
    categoria: "variacao",
    nome: "Foto cinza com pouco contraste",
    tipo: "cinza",
    descricao: "A foto de exemplo em cinza com os tons comprimidos em ≈ 91–164. O histograma ocupa só uma faixa estreita.",
    observar: [
      { processoId: "equalizacao_histograma", esperado: "O contraste volta: os tons passam a ir de ≈ 6 a 255. No painel, o histograma original ocupa só uma faixa estreita e o equalizado se espalha pela faixa toda, mas com vãos: os 74 níveis usados viram 68, espaçados." },
      { processoId: "transformacao_potencia", params: { gama: 2 }, esperado: "Escurece, mas não recupera o contraste como a equalização, porque a faixa continua estreita." },
    ],
  },
  {
    id: "foto_sal_pimenta",
    categoria: "variacao",
    nome: "Foto com sal e pimenta",
    tipo: "rgb",
    descricao: "A foto de exemplo com 8 % dos pixels virando branco ou preto nos três canais.",
    observar: [
      { processoId: "filtro_mediana", params: { janela: 3 }, esperado: "Os pontos somem: de ≈ 9 % de pixels branco ou preto puros sobra ≈ 1 %: são os pretos e brancos que já existiam na foto, como os contornos. Contornos e cores continuam nítidos." },
      { processoId: "media_gaussiana", params: { sigma: 1, janela: 5 }, esperado: "Os pontos viram manchinhas claras e escuras borradas, e a foto inteira perde nitidez." },
      { processoId: "filtro_minimo", params: { janela: 3 }, esperado: "O sal some e a pimenta se espalha em quadradinhos pretos." },
    ],
  },
  {
    id: "foto_ruido_gaussiano",
    categoria: "variacao",
    nome: "Foto com ruído gaussiano",
    tipo: "rgb",
    descricao: "A foto de exemplo com ruído gaussiano de σ = 25, sorteado em cada canal (granulado colorido).",
    observar: [
      { processoId: "media_gaussiana", params: { sigma: 1.5, janela: 9 }, esperado: "O granulado colorido some quase todo, ao custo de bordas mais suaves." },
      { processoId: "filtro_mediana", params: { janela: 5 }, esperado: "Também limpa, com bordas mais firmes que a gaussiana, mas com aspecto de \"pintura\" nas áreas lisas." },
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
      { processoId: "ruido_sal_pimenta", params: { densidade: 0.1 }, esperado: "Cerca de 10 % dos pixels viram branco ou preto, metade de cada. Mude a semente para sortear outros pixels." },
      { processoId: "equalizacao_histograma", esperado: "A foto tem média ≈ 114: a equalização clareia um pouco (média ≈ 130) e aumenta o contraste (desvio de ≈ 63 para ≈ 75)." },
      { processoId: "fatiamento_intensidade", params: { a: 100, b: 180 }, esperado: "As regiões de tons médios, entre 100 e 180, viram branco; o resto continua como estava. Com o fundo zerado, a foto vira uma máscara em preto e branco dessa faixa." },
      { processoId: "gradiente_sobel", esperado: "Os contornos do desenho aparecem claros sobre fundo escuro; as áreas lisas ficam pretas." },
      { processoId: "realce_laplaciano", esperado: "A foto fica mais nítida, com contornos mais marcados e leves halos. Na aba Laplaciano ajustado, as bordas aparecem como linhas duplas sobre cinza médio." },
      { processoId: "mascara_agucamento", params: { ganho: 2, janela: 5 }, esperado: "Contornos e texturas ganham nitidez; com ganhos altos aparecem halos nas bordas mais fortes." },
      { processoId: "ruido_gaussiano", params: { desvio: 25 }, esperado: "Granulado em toda a foto; nas áreas mais claras e mais escuras parte do ruído é cortada em 0 e 255." },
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
      { processoId: "equalizacao_histograma", esperado: "Muda pouco (média e desvio quase iguais): o histograma do cameraman já ocupa a faixa toda. Mostra que a equalização não faz milagre em imagem com bom contraste." },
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
      { processoId: "equalizacao_histograma", esperado: "A imagem escura (média ≈ 97) fica com média ≈ 128 e mais contraste: o fundo mostra textura e os relevos das moedas ganham detalhe." },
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


/** "k = 128", "γ = 0,5"… */
export const rotuloParamsTeste = (params: Record<string, number | string>) =>
  Object.entries(params)
    .map(([k, v]) => `${SIMBOLOS_PARAMETROS[k] ?? k} = ${typeof v === "number" ? v.toLocaleString("pt-BR") : v}`)
    .join(", ");

export const urlTeste = (id: string) => `/testes/${id}.png`;
