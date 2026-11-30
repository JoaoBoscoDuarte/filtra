/**
 * Textos do guia de filtros (tela de início e botão "?" do editor).
 * A API continua sendo a fonte de nome, grupo, parâmetros e tipos; aqui fica só a parte didática.
 * Um processo sem entrada aqui aparece no guia com a descrição curta vinda da API.
 */

export type ExemploExplicacao = {
  /** nome da saída em /exemplos/<processo>_<saida>.png (gerado por `make exemplos`) */
  saida: string;
  rotulo: string;
};

export type Explicacao = {
  resumo: string;
  comoFunciona: string[];
  formula?: { expressao: string; legenda: string[] };
  parametros?: Record<string, string>;
  quandoUsar: string[];
  atencao?: string;
  /** parâmetros usados nas imagens de exemplo; o primeiro exemplo vira a miniatura do guia */
  paramsExemplo?: string;
  exemplos: ExemploExplicacao[];
};

export const explicacoes: Record<string, Explicacao> = {
  rgb_componentes: {
    resumo: "Mostra separadamente quanto de vermelho, verde e azul existe em cada pixel.",
    comoFunciona: [
      "Uma imagem colorida guarda três números por pixel, de 0 a 255: as intensidades de vermelho (R), verde (G) e azul (B). Juntos, eles formam a cor que vemos.",
      "O filtro separa esses três números em três imagens em escala de cinza. Em cada uma, quanto mais claro o pixel, mais daquela cor ele tem. Um amarelo puro, por exemplo, aparece claro em R e em G e escuro em B.",
    ],
    quandoUsar: [
      "Entender de que cores uma imagem é composta.",
      "Descobrir em qual canal estão os detalhes, o contraste ou o ruído antes de aplicar outro filtro.",
      "Escolher um canal só para trabalhar em escala de cinza.",
    ],
    exemplos: [
      { saida: "R", rotulo: "Canal R" },
      { saida: "G", rotulo: "Canal G" },
      { saida: "B", rotulo: "Canal B" },
    ],
  },

  hsv_componentes: {
    resumo: "Descreve a cor pelo tom, pela pureza e pelo brilho, em vez de vermelho, verde e azul.",
    comoFunciona: [
      "O modelo HSV representa cada cor com três componentes mais próximos de como as pessoas descrevem cores:",
      "Matiz (H) é o tom: vermelho, amarelo, verde, azul… É um ângulo no círculo de cores, de 0° a 360°. Para virar uma imagem em cinza, o ângulo é levado para 0–255: 0° (vermelho) fica preto e os tons perto de 360° ficam brancos.",
      "Saturação (S) é a pureza: perto de 0 a cor é acinzentada, perto de 255 é viva. Valor (V) é o brilho: o maior entre R, G e B.",
    ],
    formula: {
      expressao: "V = max(R, G, B)    S = (V − min(R, G, B)) / V",
      legenda: ["O matiz H vem da posição da cor dominante no círculo de cores."],
    },
    quandoUsar: [
      "Separar objetos pela cor sem depender da iluminação: o matiz quase não muda entre sombra e luz.",
      "Ajustar brilho (V) ou vivacidade (S) sem alterar o tom.",
    ],
    atencao: "Em pixels quase cinzas (S perto de 0) o matiz não tem significado e pode parecer ruído.",
    exemplos: [
      { saida: "S", rotulo: "Saturação (S)" },
      { saida: "H", rotulo: "Matiz (H)" },
      { saida: "V", rotulo: "Valor (V)" },
    ],
  },

  limiarizacao: {
    resumo: "Transforma a imagem em preto e branco a partir de um limiar k.",
    comoFunciona: [
      "Cada pixel é comparado com o limiar k. Se a intensidade for maior que k, ele vira branco (255). Caso contrário, vira preto (0). Não há tons intermediários no resultado.",
      "Em imagens coloridas a regra é aplicada em cada canal separadamente. Por isso o resultado pode ter até 8 cores: cada canal fica ligado ou desligado.",
    ],
    formula: {
      expressao: "s = 255 se r > k;   s = 0 caso contrário",
      legenda: ["r: intensidade original do pixel", "s: intensidade no resultado"],
    },
    parametros: {
      k: "Quanto maior o k, menos pixels passam e mais escura fica a imagem. Um bom ponto de partida é o vale entre os dois picos do histograma.",
    },
    quandoUsar: [
      "Separar objeto e fundo quando eles têm brilhos bem diferentes.",
      "Preparar documentos escaneados para leitura (texto escuro sobre papel claro).",
      "Criar máscaras para outras etapas do processamento.",
    ],
    paramsExemplo: "k = 110",
    exemplos: [{ saida: "resultado", rotulo: "Resultado" }],
  },

  transformacao_log: {
    resumo: "Clareia os tons escuros e comprime os claros, revelando detalhes nas sombras.",
    comoFunciona: [
      "A curva logarítmica sobe rápido no começo e devagar no fim. Assim, pequenas diferenças entre tons escuros viram diferenças grandes, e os tons claros ficam mais parecidos entre si.",
      "Com c ≈ 45,99 o branco (255) continua sendo 255. Valores maiores de c estouram os claros; menores escurecem o resultado.",
    ],
    formula: {
      expressao: "s = c · log(1 + r)",
      legenda: ["r: intensidade original (0 a 255)", "c: ganho; c = 255 / log(256) ≈ 45,99 leva 255 em 255"],
    },
    parametros: {
      c: "Escala o resultado. O padrão mantém a faixa 0–255; aumentar clareia tudo e satura os tons claros.",
    },
    quandoUsar: [
      "Imagens com faixa dinâmica muito grande, como o espectro de Fourier, em que poucos pontos muito claros escondem o resto.",
      "Fotos escuras em que os detalhes estão nas sombras.",
    ],
    paramsExemplo: "c = 45,99",
    exemplos: [{ saida: "resultado", rotulo: "Resultado" }],
  },

  transformacao_potencia: {
    resumo: "Correção gama: clareia ou escurece a imagem de forma controlada pelo expoente γ.",
    comoFunciona: [
      "A intensidade é normalizada para o intervalo [0, 1], elevada a γ e multiplicada por c. Depois volta para 0–255.",
      "Com γ < 1 a curva fica acima da diagonal e a imagem clareia, principalmente nos tons escuros. Com γ > 1 fica abaixo e a imagem escurece. γ = 1 e c = 1 não mudam nada.",
    ],
    formula: {
      expressao: "s = c · r^γ",
      legenda: ["r: intensidade normalizada em [0, 1]", "γ: expoente (gama)", "c: ganho"],
    },
    parametros: {
      c: "Multiplica o resultado. Acima de 1 clareia e pode estourar os claros.",
      gama: "Menor que 1 clareia, maior que 1 escurece. Valores perto de 1 dão ajustes sutis.",
    },
    quandoUsar: [
      "Corrigir imagens muito escuras (γ < 1) ou lavadas (γ > 1).",
      "Compensar a resposta não linear de monitores e câmeras (correção gama).",
    ],
    paramsExemplo: "γ = 0,5",
    exemplos: [{ saida: "resultado", rotulo: "Resultado" }],
  },
};

export const urlExemplo = (processoId: string, saida: string) => `/exemplos/${processoId}_${saida}.png`;
export const URL_ORIGINAL_EXEMPLO = "/exemplos/original.png";

/** Miniatura de um processo (primeiro exemplo do guia), ou null se ele ainda não tem exemplo. */
export const miniaturaDe = (processoId: string) => {
  const ex = explicacoes[processoId]?.exemplos[0];
  return ex ? urlExemplo(processoId, ex.saida) : null;
};
