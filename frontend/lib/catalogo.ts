/** Catálogo exibido na home: os 23 processos do enunciado e o que já está disponível. */

export type ItemCatalogo = {
  id: string;
  nome: string;
  resumo: string;
  /** Miniatura real (gerada pelo próprio core) quando o filtro já existe. */
  miniatura?: string;
};

export type GrupoCatalogo = { nome: string; itens: ItemCatalogo[] };

const ex = (arquivo: string) => `/exemplos/${arquivo}.png`;

export const catalogo: GrupoCatalogo[] = [
  {
    nome: "Decomposição de cores",
    itens: [
      { id: "rgb_componentes", nome: "Componentes RGB", resumo: "Canais vermelho, verde e azul em cinza.", miniatura: ex("rgb_componentes_R") },
      { id: "hsv_componentes", nome: "Componentes HSV", resumo: "Matiz, saturação e valor em cinza.", miniatura: ex("hsv_componentes_S") },
    ],
  },
  {
    nome: "Transformações de intensidade",
    itens: [
      { id: "limiarizacao", nome: "Limiarização", resumo: "Binariza a imagem a partir de um limiar k.", miniatura: ex("limiarizacao_resultado") },
      { id: "transformacao_log", nome: "Transformação logarítmica", resumo: "Realça tons escuros com ganho c.", miniatura: ex("transformacao_log_resultado") },
      { id: "transformacao_potencia", nome: "Transformação de potência", resumo: "Brilho e contraste com ganho c e gama γ.", miniatura: ex("transformacao_potencia_resultado") },
      { id: "equalizacao", nome: "Equalização de histograma", resumo: "Distribui melhor os tons (só imagens cinza)." },
      { id: "fatiamento", nome: "Fatiamento por intensidade", resumo: "Destaca uma faixa [A, B] de intensidades." },
    ],
  },
  {
    nome: "Filtros no espaço",
    itens: [
      { id: "gaussiana", nome: "Média gaussiana", resumo: "Suaviza com desvio padrão σ e janela." },
      { id: "mediana", nome: "Mediana", resumo: "Remove ruído preservando bordas." },
      { id: "minimo", nome: "Mínimo", resumo: "Erosão: o menor valor da janela." },
      { id: "maximo", nome: "Máximo", resumo: "Dilatação: o maior valor da janela." },
      { id: "mediana_adaptativa", nome: "Mediana adaptativa", resumo: "Mediana com janela que cresce conforme o ruído." },
      { id: "mascara_agucamento", nome: "Máscara de aguçamento", resumo: "Realça detalhes com ganho e janela." },
      { id: "laplaciano", nome: "Realce por Laplaciano", resumo: "Realce de bordas e o Laplaciano ajustado." },
      { id: "sobel", nome: "Gradiente de Sobel", resumo: "Magnitude do gradiente da imagem." },
    ],
  },
  {
    nome: "Filtros na frequência",
    itens: [
      { id: "pb_gaussiano", nome: "Passa-baixa gaussiano", resumo: "Suaviza cortando altas frequências." },
      { id: "pa_gaussiano", nome: "Passa-alta gaussiano", resumo: "Realça detalhes e bordas." },
      { id: "pb_butterworth", nome: "Passa-baixa de Butterworth", resumo: "Corte com ordem ajustável." },
      { id: "pa_butterworth", nome: "Passa-alta de Butterworth", resumo: "Realce com ordem ajustável." },
    ],
  },
  {
    nome: "Ruídos",
    itens: [
      { id: "ruido_gaussiano", nome: "Ruído gaussiano aditivo", resumo: "Intensidade e distribuição ajustáveis." },
      { id: "ruido_sal", nome: "Ruído sal", resumo: "Pixels brancos aleatórios." },
      { id: "ruido_pimenta", nome: "Ruído pimenta", resumo: "Pixels pretos aleatórios." },
      { id: "ruido_sal_pimenta", nome: "Ruído sal e pimenta", resumo: "Os dois juntos, com distribuição ajustável." },
    ],
  },
];

export const totalProcessos = catalogo.reduce((n, g) => n + g.itens.length, 0);
export const totalDisponiveis = catalogo.reduce((n, g) => n + g.itens.filter((i) => i.miniatura).length, 0);
