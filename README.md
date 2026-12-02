<p align="center">
  <img src="docs/img/icone.svg" alt="Ícone do filtra: uma lente dividida ao meio" width="96">
</p>

<h1 align="center">filtra</h1>

<p align="center">
  Aplique processos de processamento digital de imagens no navegador, compare com a original e baixe o resultado.
</p>

<p align="center">
  <img alt="Python 3.12+" src="https://img.shields.io/badge/Python-3.12%2B-3776AB?logo=python&logoColor=white">
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white">
  <img alt="OpenCV" src="https://img.shields.io/badge/OpenCV-5C3EE8?logo=opencv&logoColor=white">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white">
  <img alt="Testes" src="https://img.shields.io/badge/testes-253%20passando-2ea44f">
</p>

O **filtra** é uma aplicação web local, feita para a 3ª unidade de *Introdução ao Processamento Digital de Imagens* (UFPB). Ela aplica **23 processos** a imagens em **cinza (8 bits)** ou **RGB (24 bits)**, mostra a original e o resultado lado a lado, traz histogramas e imagens de apoio (Laplaciano, espectro de Fourier, máscara) e salva o resultado em PNG.

Cada processo tem uma explicação com a fórmula em LaTeX, os parâmetros editáveis e imagens de teste com o resultado esperado, para conferir se o filtro está certo.

| Original | Média gaussiana | Mediana | Sobel | Passa-baixa gaussiano |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/img/original.png" width="150"> | <img src="docs/img/media_gaussiana_resultado.png" width="150"> | <img src="docs/img/filtro_mediana_resultado.png" width="150"> | <img src="docs/img/gradiente_sobel_resultado.png" width="150"> | <img src="docs/img/passa_baixa_gaussiano_resultado.png" width="150"> |

## Começando

Requisitos: Python 3.12+ com [uv](https://docs.astral.sh/uv/) e Node 20+ com [pnpm](https://pnpm.io/).

```bash
make setup   # instala backend (uv) e frontend (pnpm)
make dev     # API em :8000 e interface em http://localhost:3000
```

Outros comandos:

| Comando | O que faz |
| --- | --- |
| `make test` | testes do backend (pytest) |
| `make lint` | ruff, mypy, eslint e tsc |
| `make exemplos` | regera as imagens de exemplo |
| `make imagens-teste` | regera as imagens de teste (Arquivo → Imagens de teste) |

## Como usar

1. **Abra uma imagem**: arraste um arquivo para a janela, use Arquivo → Abrir imagem (`Ctrl+O`), a imagem de exemplo ou uma das imagens de teste. Aceita PNG, JPEG, WebP, BMP e TIFF (até 20 MB); a saída é sempre PNG.
2. **Monte a pilha de filtros**: escolha na biblioteca (à esquerda) e ajuste os parâmetros no painel da direita. Em **Separados**, cada filtro é aplicado à imagem original. Em **Em sequência**, cada filtro recebe o resultado do anterior (por exemplo, ruído → mediana → limiarização).
3. **Aplique e compare** (`Ctrl+Enter`): cada filtro vira um resultado na faixa de baixo, comparado com a original (deslizando, lado a lado ou só o resultado). Baixe um PNG, os selecionados ou tudo em `.zip`.

## Processos disponíveis

| Grupo | Processos |
| --- | --- |
| **Decomposição de cores** | componentes RGB, componentes HSV |
| **Transformações de intensidade** | limiarização, logarítmica, potência, equalização de histograma (só cinza), fatiamento por intensidade |
| **Filtros no espaço** (janela ímpar, 3 a 31) | média gaussiana, mediana, mínimo, máximo, mediana adaptativa, máscara de aguçamento, realce por Laplaciano, gradiente de Sobel |
| **Filtros na frequência** | passa-baixa e passa-alta, gaussianos e de Butterworth |
| **Ruídos** | gaussiano, sal, pimenta, sal e pimenta |

Em imagens RGB os filtros de intensidade e espaciais atuam em cada canal. Processos que não se aplicam ao tipo da imagem ficam desabilitados.

## Como é feito

```
backend/   núcleo em Python puro (imagens são arrays uint8) + API FastAPI
frontend/  Next.js 16, Tailwind v4 e shadcn; formulários gerados do esquema dos parâmetros
scripts/   geradores das imagens de exemplo e de teste
docs/      arquitetura, tecnologias, decisões e checklist
```

Cada processo é um arquivo em `backend/core/processos/`, com uma classe de parâmetros (Pydantic) e um método `aplicar`. Um registro central alimenta a API, e o frontend monta a interface a partir dela: **adicionar um processo é criar um arquivo**. Os filtros usam OpenCV e NumPy; os que não existem prontos (Butterworth, gaussianos na frequência, mediana adaptativa) foram montados por nós seguindo o Gonzalez & Woods.

Mais detalhes em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md), [`docs/TECNOLOGIAS.md`](docs/TECNOLOGIAS.md), [`docs/CONTRIBUICAO.md`](docs/CONTRIBUICAO.md) (decisões de projeto) e [`docs/CHECKLIST.md`](docs/CHECKLIST.md) (andamento das revisões).

## Autores

João Bosco Duarte e Maria Mariana, UFPB, Introdução ao Processamento Digital de Imagens.
