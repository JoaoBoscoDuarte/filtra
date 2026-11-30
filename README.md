# filtra

Aplicação web local para aplicar processos de processamento digital de imagens a PNGs (cinza 8 bits ou RGB 24 bits), comparar com a original e baixar os resultados. Projeto da disciplina de Introdução ao PDI (UFPB). Documentação em [`docs/`](docs/).

## Requisitos

- Python 3.12+ com [uv](https://docs.astral.sh/uv/)
- Node 20+ com [pnpm](https://pnpm.io/)

## Rodar

```bash
make setup   # instala backend (uv) e frontend (pnpm)
make dev     # API em :8000 e interface em http://localhost:3000
```

Outros comandos: `make test` (pytest), `make lint` (ruff, mypy, eslint, tsc), `make exemplos` (regera as imagens de exemplo), `make imagens-teste` (regera as imagens de teste, abertas em Arquivo → Imagens de teste).

## Como usar

1. **Abra uma imagem**: arraste um PNG para a janela, use Arquivo → Abrir imagem (`Ctrl+O`), a imagem de exemplo ou uma das imagens de teste.
2. **Monte a pilha de filtros**: escolha na biblioteca (à esquerda) e ajuste os parâmetros no painel da direita. Em **Separados**, cada filtro é aplicado à imagem original. Em **Em sequência**, cada filtro recebe o resultado do anterior (por exemplo, ruído → mediana → limiarização), e cada passo aparece como resultado.
3. **Aplique e compare** (`Ctrl+Enter`): cada filtro vira um resultado na faixa de baixo, comparado com a original no centro (deslizando, lado a lado ou só o resultado). Baixe um PNG, os selecionados ou tudo em `.zip`.

A tela de início traz o guia de filtros, com a explicação de cada processo. As imagens de teste mostram o resultado esperado de cada filtro, para conferir se ele está certo.

## Filtros disponíveis

- **Decomposição de cores**: componentes RGB, componentes HSV
- **Transformações de intensidade**: limiarização, logarítmica, potência, equalização de histograma (só cinza, com os histogramas antes e depois), fatiamento por intensidade (faixa [A, B], fundo preservado ou zerado)
- **Filtros no espaço** (janela ímpar de 3 a 31): média gaussiana, mediana, mínimo, máximo, mediana adaptativa (janela máxima), máscara de aguçamento, realce por Laplaciano (com o Laplaciano ajustado) e gradiente de Sobel (com Gx e Gy)
- **Filtros na frequência**: passa-baixa e passa-alta, gaussianos e de Butterworth (com o espectro, o filtro H e o espectro filtrado)
- **Ruídos**: gaussiano, sal, pimenta, sal e pimenta

Todos os processos pedidos no enunciado estão implementados. O andamento das revisões está em [docs/CHECKLIST.md](docs/CHECKLIST.md).
