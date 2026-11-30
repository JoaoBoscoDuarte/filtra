# Organização e contribuição

Projeto em dupla: João Bosco e Maria Mariana (Mari). O progresso fica em [CHECKLIST.md](CHECKLIST.md).

## Fluxo de cada processo

O enunciado não exige implementação manual dos algoritmos ("não há restrições sobre o ferramental"), então usamos bibliotecas (OpenCV, SciPy, scikit-image, NumPy). Os processos sem função pronta (filtros de Butterworth e gaussianos na frequência, mediana adaptativa) são montados por nós em cima de `numpy.fft` e NumPy.

1. **Estudar**: os dois estudam o processo, já que as perguntas da avaliação são individuais. Critério: explicar o resultado esperado sem consultar nada, mesmo que a biblioteca faça a conta.
2. **Integrar**: uma pessoa vira responsável, registra o nome no checklist e cria o processo (classe, parâmetros, chamada à biblioteca).
3. **Testar**: rodar com as imagens de teste (cinza e RGB) e conferir se o resultado é coerente com a teoria.
4. **Revisão cruzada**: a outra pessoa revisa código e resultado. Quem foi responsável não revisa o próprio trabalho.
5. **Revisão final**: depois da revisão cruzada, os dois fazem juntos uma revisão mais profunda: casos-limite (imagem toda preta ou branca, janela grande, parâmetros extremos), cinza e RGB, e se o resultado é coerente com a teoria.
6. **Desempenho**: medir o tempo de processamento e de exibição. Se ficar lento, otimizar antes de marcar como concluído.

## Onde fica o código

Um arquivo por processo em `backend/core/processos/`, com a classe e a chamada à biblioteca (estrutura completa em [ARQUITETURA.md](ARQUITETURA.md)):

```
backend/core/processos/
  limiarizacao.py
  filtro_mediana.py
  ...
```

## Decisões de projeto

- **RGB em filtros de intensidade** (limiarização, log, potência): aplicados por canal, o que preserva a cor. Cinza segue o mesmo caminho com um único canal.
- **HSV**: o matiz é calculado em ponto flutuante (0° a 360°) e levado para 0–255 na exibição, com erro abaixo de 1°. O caminho de 8 bits do OpenCV guarda o matiz em passos de 2° (0–179) e foi evitado por isso. Saturação e valor ficam como estão.
- **Fatiamento**: a faixa [A, B] vira 255; fora dela o fundo é preservado ou zerado, por canal em RGB.
- **Máscara de aguçamento**: `g = f + k(f − f suave)`, com a gaussiana definida pela janela (σ = 0,3·((n − 1)/2 − 1) + 0,8, a regra do OpenCV). Em k = 1 é o aguçamento e em k > 1, high-boost. A máscara aparece como imagem auxiliar.
- **Laplaciano**: núcleo de 8 vizinhos (soma dos vizinhos menos 8 vezes o centro), generalizado para a janela n com a mesma intensidade; o realce é `g = f − c·∇²f` e o Laplaciano ajustado (mínimo → 0, máximo → 255) é uma imagem auxiliar.
- **Sobel**: magnitude √(Gx² + Gy²) reescalada para 0–255 pelo maior valor da imagem; Gx e Gy aparecem como imagens auxiliares, com 128 = derivada zero.
- **Mediana adaptativa**: algoritmo do Gonzalez & Woods (níveis A e B). Passando de Smax sem decidir, vale a mediana; borda replicada. Uma linha de 1 px é tratada como impulso.
- **Vários filtros**: há dois modos. Em "Separados" (padrão) cada filtro roda sobre a imagem original e gera o seu resultado. Em "Em sequência" cada filtro recebe a saída do anterior e cada passo vira um resultado. Processos com mais de uma saída (componentes RGB e HSV, declarados em `Processo.saidas`) só podem ser o último passo.
- **Aplicação**: só ao clicar em Aplicar, para não reprocessar a cada movimento de slider.
- **Compartilhar**: Web Share API quando o navegador suporta; senão copia a imagem para a área de transferência ou baixa o arquivo.

## Interface

- Sempre revisar o front atrás de erros: console do navegador, estados de carregamento, parâmetros inválidos, imagem cinza x RGB.
- Considerar o tempo de renderização além do de processamento: evitar reprocessar a cada pequena mudança de parâmetro e exibir indicação de carregamento em processos lentos.
