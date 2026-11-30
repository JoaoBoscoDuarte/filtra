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

1. **Imagem**: arraste ou escolha um PNG (há um botão de imagem de exemplo).
2. **Filtros**: adicione um ou mais filtros e ajuste os parâmetros. Cada filtro é aplicado à imagem original.
3. **Resultados**: compare original e resultado lado a lado, baixe um PNG, os selecionados ou tudo em `.zip`, ou compartilhe.

## Filtros disponíveis

Componentes RGB, componentes HSV, limiarização, transformação logarítmica e transformação de potência. Os demais ainda não estão implementados (veja [docs/CHECKLIST.md](docs/CHECKLIST.md)).
