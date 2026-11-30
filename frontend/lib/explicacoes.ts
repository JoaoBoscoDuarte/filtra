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
  /** imagem de entrada do exemplo (/exemplos/entrada_<nome>.png); sem ela, a foto original */
  entradaExemplo?: { arquivo: string; rotulo: string };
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
      expressao: "V = \\max(R, G, B) \\qquad S = \\dfrac{V - \\min(R, G, B)}{V}",
      legenda: ["O matiz $H$ vem da posição da cor dominante no círculo de cores."],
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
      expressao: "s = \\begin{cases} 255 & \\text{se } r > k \\\\ 0 & \\text{caso contrário} \\end{cases}",
      legenda: ["$r$: intensidade original do pixel", "$s$: intensidade no resultado", "$k$: limiar"],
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
      expressao: "s = c \\cdot \\log(1 + r)",
      legenda: ["$r$: intensidade original (0 a 255)", "$c$: ganho; $c = 255 / \\log(256) \\approx 45{,}99$ leva 255 em 255"],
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
      expressao: "s = c \\cdot r^{\\gamma}",
      legenda: ["$r$: intensidade normalizada em $[0, 1]$", "$\\gamma$: expoente (gama)", "$c$: ganho"],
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

  media_gaussiana: {
    resumo: "Suaviza a imagem com uma média ponderada: os vizinhos mais próximos pesam mais.",
    comoFunciona: [
      "Cada pixel vira a média da vizinhança n × n, mas com pesos tirados de uma gaussiana (um sino) centrada nele. O pixel central pesa mais e os pesos caem conforme a distância.",
      "O desvio σ controla a largura do sino: σ pequeno quase não muda a imagem, σ grande borra bastante. A janela precisa ter ≈ 6σ de lado para caber o sino inteiro; se for menor, o sino é cortado e o filtro fica mais fraco.",
    ],
    formula: {
      expressao: "G(x, y) = \\dfrac{e^{-\\frac{x^2 + y^2}{2\\sigma^2}}}{\\sum G}",
      legenda: ["$(x, y)$: distância até o pixel central", "$\\sigma$: desvio padrão", "os pesos são divididos pela soma, então a média da imagem se mantém"],
    },
    parametros: {
      sigma: "Largura da gaussiana. Dobrar σ mais que dobra o borrão percebido.",
      janela: "Lado da vizinhança. Para σ = 1, uma janela 7 × 7 já contém praticamente toda a gaussiana.",
    },
    quandoUsar: [
      "Reduzir ruído gaussiano (granulado fino).",
      "Suavizar antes de detectar bordas, para o detector não reagir ao ruído.",
    ],
    atencao: "Borra as bordas junto com o ruído. Para ruído sal e pimenta, a mediana funciona muito melhor.",
    paramsExemplo: "σ = 1,5, janela 7",
    entradaExemplo: { arquivo: "gaussiano", rotulo: "Com ruído" },
    exemplos: [{ saida: "resultado", rotulo: "Suavizada" }],
  },

  filtro_mediana: {
    resumo: "Troca cada pixel pela mediana dos vizinhos. Remove sal e pimenta sem borrar as bordas.",
    comoFunciona: [
      "Os valores da vizinhança n × n são ordenados e o do meio vira o novo valor do pixel. Num 3 × 3 são 9 valores, e o quinto da lista ordenada é a mediana.",
      "Um ponto de sal (255) ou pimenta (0) fica sempre numa ponta da lista, então quase nunca é escolhido: ele some. Numa borda, a maioria dos vizinhos está de um dos lados, então a borda continua nítida.",
    ],
    parametros: {
      janela: "Janelas maiores removem manchas de ruído maiores, mas apagam detalhes finos e arredondam cantos.",
    },
    quandoUsar: [
      "Ruído impulsivo: sal, pimenta, sal e pimenta, pixels mortos.",
      "Limpar a imagem preservando contornos.",
    ],
    atencao: "Não é linear: não existe um núcleo de convolução para a mediana. Linhas mais finas que metade da janela desaparecem.",
    paramsExemplo: "janela 3",
    entradaExemplo: { arquivo: "sal_pimenta", rotulo: "Com sal e pimenta" },
    exemplos: [{ saida: "resultado", rotulo: "Mediana" }],
  },

  filtro_minimo: {
    resumo: "Troca cada pixel pelo menor valor da vizinhança. Escurece e apaga pontos brancos.",
    comoFunciona: [
      "Cada pixel recebe o menor valor da vizinhança n × n. Regiões claras encolhem e regiões escuras crescem, o que equivale à erosão da morfologia matemática.",
      "Um ponto branco isolado (sal) é cercado por vizinhos mais escuros, então some. Já um ponto preto (pimenta) se espalha e vira um quadrado do tamanho da janela.",
    ],
    formula: { expressao: "s(x, y) = \\min \\{\\, r(i, j) : (i, j) \\in W(x, y) \\,\\}", legenda: ["$r$: imagem original", "$s$: resultado", "$W(x, y)$: janela centrada em $(x, y)$"] },
    parametros: {
      janela: "Uma região clara encolhe (n − 1) / 2 pixels de cada lado. Objetos claros menores que a janela desaparecem.",
    },
    quandoUsar: ["Remover ruído sal.", "Separar objetos claros que se tocam por pontes finas."],
    atencao: "Piora o ruído pimenta: cada ponto preto vira um quadrado preto.",
    paramsExemplo: "janela 3",
    entradaExemplo: { arquivo: "sal", rotulo: "Com sal" },
    exemplos: [{ saida: "resultado", rotulo: "Mínimo" }],
  },

  filtro_maximo: {
    resumo: "Troca cada pixel pelo maior valor da vizinhança. Clareia e apaga pontos pretos.",
    comoFunciona: [
      "Cada pixel recebe o maior valor da vizinhança n × n. Regiões claras crescem e regiões escuras encolhem, o que equivale à dilatação da morfologia matemática.",
      "Um ponto preto isolado (pimenta) é cercado por vizinhos mais claros, então some. Já um ponto branco (sal) se espalha e vira um quadrado do tamanho da janela.",
    ],
    formula: { expressao: "s(x, y) = \\max \\{\\, r(i, j) : (i, j) \\in W(x, y) \\,\\}", legenda: ["$r$: imagem original", "$s$: resultado", "$W(x, y)$: janela centrada em $(x, y)$"] },
    parametros: {
      janela: "Uma região clara cresce (n − 1) / 2 pixels de cada lado. Buracos escuros menores que a janela são preenchidos.",
    },
    quandoUsar: ["Remover ruído pimenta.", "Fechar falhas e buracos pequenos em objetos claros."],
    atencao: "Piora o ruído sal: cada ponto branco vira um quadrado branco.",
    paramsExemplo: "janela 3",
    entradaExemplo: { arquivo: "pimenta", rotulo: "Com pimenta" },
    exemplos: [{ saida: "resultado", rotulo: "Máximo" }],
  },

  ruido_gaussiano: {
    resumo: "Soma a cada pixel um valor aleatório de uma distribuição normal: o granulado de sensor.",
    comoFunciona: [
      "Para cada pixel é sorteado um número de uma normal com média μ e desvio σ, que é somado à intensidade. O resultado é recortado em 0–255.",
      "Cerca de 68 % dos pixels mudam no máximo σ níveis e 95 % no máximo 2σ. Em imagens coloridas cada canal recebe um sorteio próprio, por isso o granulado aparece colorido.",
    ],
    formula: { expressao: "s = r + \\eta, \\qquad \\eta \\sim \\mathcal{N}(\\mu, \\sigma^2)", legenda: ["$r$: intensidade original", "$\\\\eta$: ruído sorteado por pixel"] },
    parametros: {
      desvio: "Intensidade do ruído. Com σ = 25 o granulado já é bem visível.",
      media: "Desloca o ruído: com μ > 0 a imagem também clareia, com μ < 0 escurece.",
      semente: "Controla o sorteio. A mesma semente gera sempre o mesmo ruído, o que permite comparar filtros com a mesma entrada.",
    },
    quandoUsar: ["Simular ruído de sensor em pouca luz.", "Gerar entradas para testar a média gaussiana e outros filtros de suavização."],
    atencao: "Em regiões quase pretas ou quase brancas parte do ruído é cortada em 0 ou 255, então a média ali deixa de ser μ.",
    paramsExemplo: "σ = 25, μ = 0",
    exemplos: [{ saida: "resultado", rotulo: "Com ruído" }],
  },

  ruido_sal: {
    resumo: "Pixels sorteados viram branco puro (255).",
    comoFunciona: [
      "Cada pixel tem uma chance igual à densidade de ser atingido. Os atingidos viram 255; os outros não mudam.",
      "Em imagens coloridas o mesmo pixel vira branco nos três canais, como um pixel queimado do sensor.",
    ],
    parametros: { densidade: "Fração dos pixels atingidos: 0,05 atinge cerca de 5 %.", semente: "A mesma semente atinge sempre os mesmos pixels." },
    quandoUsar: ["Gerar entradas para testar o filtro de mínimo e a mediana."],
    paramsExemplo: "densidade 0,08",
    exemplos: [{ saida: "resultado", rotulo: "Com sal" }],
  },

  ruido_pimenta: {
    resumo: "Pixels sorteados viram preto puro (0).",
    comoFunciona: [
      "Cada pixel tem uma chance igual à densidade de ser atingido. Os atingidos viram 0; os outros não mudam.",
      "Em imagens coloridas o mesmo pixel vira preto nos três canais, como um pixel morto do sensor.",
    ],
    parametros: { densidade: "Fração dos pixels atingidos: 0,05 atinge cerca de 5 %.", semente: "A mesma semente atinge sempre os mesmos pixels." },
    quandoUsar: ["Gerar entradas para testar o filtro de máximo e a mediana."],
    paramsExemplo: "densidade 0,08",
    exemplos: [{ saida: "resultado", rotulo: "Com pimenta" }],
  },

  ruido_sal_pimenta: {
    resumo: "Pixels sorteados viram branco ou preto: o ruído impulsivo clássico.",
    comoFunciona: [
      "Uma fração dos pixels (a densidade) é atingida. Entre os atingidos, a proporção de sal define quantos viram branco; o resto vira preto.",
      "Com proporção 0,5, metade vira sal e metade pimenta. Com 0 ou 1 o resultado é igual ao ruído só de pimenta ou só de sal.",
    ],
    parametros: {
      densidade: "Fração total dos pixels atingidos.",
      proporcao_sal: "Distribuição entre sal e pimenta: 0 = só pimenta, 1 = só sal.",
      semente: "A mesma semente atinge sempre os mesmos pixels.",
    },
    quandoUsar: ["Simular falhas de transmissão ou pixels defeituosos.", "Gerar entradas para testar a mediana, que é o filtro certo para este ruído."],
    atencao: "Mínimo e máximo sozinhos não resolvem: cada um remove um tipo de impulso e espalha o outro.",
    paramsExemplo: "densidade 0,08, proporção 0,5",
    exemplos: [{ saida: "resultado", rotulo: "Com sal e pimenta" }],
  },

  equalizacao_histograma: {
    resumo: "Redistribui os tons para usar toda a faixa 0–255: aumenta o contraste automaticamente.",
    comoFunciona: [
      "O histograma conta quantos pixels há em cada nível de cinza. Numa imagem com pouco contraste, os pixels se amontoam numa faixa estreita.",
      "A equalização usa como transformação a distribuição acumulada: cada nível r vira 255 vezes a fração de pixels com nível até r. Faixas com muitos pixels são esticadas e faixas vazias encolhem, e o histograma resultante fica aproximadamente plano.",
    ],
    formula: {
      expressao: "s_k = (L - 1) \\sum_{j=0}^{k} \\dfrac{n_j}{MN}",
      legenda: ["$n_j$: número de pixels com nível $j$", "$MN$: total de pixels", "$L - 1 = 255$"],
    },
    quandoUsar: [
      "Imagens escuras, claras demais ou lavadas, com o histograma concentrado numa faixa.",
      "Realçar detalhes antes de inspecionar a imagem visualmente.",
    ],
    atencao: "Só funciona em imagens cinza (desabilitada para RGB). O histograma final não fica perfeitamente plano: níveis com muitos pixels não podem ser divididos, então aparecem picos com vãos entre eles. Também realça ruído em áreas lisas.",
    entradaExemplo: { arquivo: "cinza_baixo_contraste", rotulo: "Pouco contraste" },
    exemplos: [{ saida: "resultado", rotulo: "Equalizada" }],
  },

  passa_baixa_gaussiano: {
    resumo: "Suaviza no domínio da frequência: deixa passar as frequências baixas e atenua as altas.",
    comoFunciona: [
      "A imagem é levada ao domínio da frequência pela DFT. No espectro centralizado, o centro guarda as variações lentas (regiões lisas) e as bordas guardam as variações rápidas (bordas, texturas e ruído).",
      "O filtro multiplica o espectro por uma gaussiana centrada na origem: perto do centro vale quase 1, longe vale quase 0. Ao voltar para o espaço, sobra a imagem suavizada.",
      "A gaussiana não tem um corte abrupto, por isso não produz os anéis (ringing) do filtro ideal.",
    ],
    formula: {
      expressao: "H(u, v) = e^{-D^2(u, v) / 2D_0^2}",
      legenda: ["$D(u, v)$: distância ao centro do espectro", "$D_0$: frequência de corte; em $D = D_0$, $H \\approx 0{,}607$"],
    },
    parametros: {
      corte: "Quanto menor o D₀, mais frequências são cortadas e mais borrada fica a imagem.",
    },
    quandoUsar: ["Suavizar e reduzir ruído de alta frequência.", "Entender o efeito de cada faixa de frequência (compare com o espectro nas abas)."],
    atencao: "A imagem é preenchida até o dobro do tamanho antes da DFT (como pede o livro). Use as abas Espectro, Filtro H e Espectro × H para ver o que acontece na frequência.",
    paramsExemplo: "D₀ = 25",
    exemplos: [{ saida: "resultado", rotulo: "Passa-baixa" }],
  },

  passa_alta_gaussiano: {
    resumo: "Realça bordas no domínio da frequência: remove as frequências baixas e deixa as altas.",
    comoFunciona: [
      "É o complemento do passa-baixa: H = 1 − gaussiana. O centro do espectro (incluindo a média da imagem, em D = 0) é zerado, e só as variações rápidas passam.",
      "Como a média some, o resultado oscila em torno de zero, com valores negativos. Por isso a opção de reescalar: regiões lisas viram cinza-médio e as bordas ficam claras ou escuras.",
    ],
    formula: { expressao: "H(u, v) = 1 - e^{-D^2(u, v) / 2D_0^2}", legenda: ["$D_0$: frequência de corte; acima dela quase tudo passa"] },
    parametros: {
      corte: "Quanto maior o D₀, mais frequências são removidas e mais finas ficam as bordas que sobram.",
      reescalar: "Ligado, o resultado é esticado para 0–255 e as bordas ficam visíveis. Desligado, os negativos viram 0 e a imagem fica quase preta.",
    },
    quandoUsar: ["Destacar bordas e detalhes finos.", "Base para realce: somar o passa-alta à original aguça a imagem."],
    paramsExemplo: "D₀ = 25, reescalado",
    exemplos: [{ saida: "resultado", rotulo: "Passa-alta" }],
  },

  passa_baixa_butterworth: {
    resumo: "Passa-baixa com transição ajustável: a ordem n vai de suave (gaussiano) a abrupta (ideal).",
    comoFunciona: [
      "Assim como o gaussiano, deixa passar as frequências perto do centro e atenua as distantes, mas a forma da transição depende da ordem n.",
      "Com n = 1 a transição é bem suave e não há anéis. Conforme n cresce o corte fica abrupto, perto do filtro ideal, e aparecem anéis (ringing): numa borda de 0 a 200, o sobressinal é ≈ 7 níveis com n = 2 e ≈ 15 com n = 5.",
    ],
    formula: {
      expressao: "H(u, v) = \\dfrac{1}{1 + \\left[ D(u, v) / D_0 \\right]^{2n}}",
      legenda: ["$D_0$: frequência de corte; em $D = D_0$, $H = 0{,}5$ para qualquer $n$", "$n$: ordem do filtro"],
    },
    parametros: {
      corte: "Quanto menor o D₀, mais borrada a imagem.",
      ordem: "Ordem 1: sem anéis. Ordem 2: anéis leves, quase imperceptíveis. Ordem 5 ou mais: corte quase ideal e anéis visíveis perto das bordas.",
    },
    quandoUsar: ["Suavizar com controle de quão abrupto é o corte.", "Mostrar a diferença entre corte suave e abrupto (compare n = 1 e n = 10)."],
    paramsExemplo: "D₀ = 25, n = 2",
    exemplos: [{ saida: "resultado", rotulo: "Passa-baixa" }],
  },

  passa_alta_butterworth: {
    resumo: "Passa-alta com transição ajustável pela ordem n: realça bordas.",
    comoFunciona: [
      "É o complemento do passa-baixa de Butterworth: zera o centro do espectro e deixa passar o que está longe dele.",
      "A ordem controla a transição; ordens altas aproximam o filtro ideal e podem gerar anéis em volta das bordas.",
    ],
    formula: {
      expressao: "H(u, v) = \\dfrac{1}{1 + \\left[ D_0 / D(u, v) \\right]^{2n}}",
      legenda: ["$D_0$: frequência de corte; em $D = D_0$, $H = 0{,}5$", "no centro ($D = 0$), $H = 0$"],
    },
    parametros: {
      corte: "Quanto maior o D₀, mais frequências são removidas.",
      ordem: "Quanto maior, mais abrupto o corte.",
      reescalar: "Ligado, o resultado é esticado para 0–255 e as bordas ficam visíveis sobre cinza.",
    },
    quandoUsar: ["Destacar bordas com controle da transição."],
    paramsExemplo: "D₀ = 25, n = 2, reescalado",
    exemplos: [{ saida: "resultado", rotulo: "Passa-alta" }],
  },
};

export const urlExemplo = (processoId: string, saida: string) => `/exemplos/${processoId}_${saida}.png`;
export const URL_ORIGINAL_EXEMPLO = "/exemplos/original.png";

/** Entrada usada no exemplo de um processo: a foto original ou uma versão ruidosa dela. */
export const entradaDe = (processoId: string) => {
  const e = explicacoes[processoId]?.entradaExemplo;
  return e ? { url: `/exemplos/entrada_${e.arquivo}.png`, rotulo: e.rotulo } : { url: URL_ORIGINAL_EXEMPLO, rotulo: "Original" };
};

/** Miniatura de um processo (primeiro exemplo do guia), ou null se ele ainda não tem exemplo. */
export const miniaturaDe = (processoId: string) => {
  const ex = explicacoes[processoId]?.exemplos[0];
  return ex ? urlExemplo(processoId, ex.saida) : null;
};
