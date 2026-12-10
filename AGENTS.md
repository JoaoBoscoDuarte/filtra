# filtra

App web local de processamento digital de imagens (3ª unidade de IPDI, UFPB): FastAPI + OpenCV em `backend/`, Next.js em `frontend/`. Projeto em dupla (João Bosco e Mari).

## Comandos (na raiz)

- `make setup`: instala backend (`uv`) e frontend (`pnpm`)
- `make dev`: API em :8000 e interface em :3000
- `make test`: testes do backend. Um arquivo só: `cd backend && uv run pytest tests/test_intensidade.py -q`
- `make lint`: ruff, mypy, eslint e tsc. Em clone limpo, rode antes `cd frontend && pnpm exec next typegen` (sem isso o tsc falha com `Cannot find name 'LayoutProps'`)
- `cd frontend && pnpm build`: build de produção (precisa de internet para o Google Fonts)
- `make exemplos` e `make imagens-teste`: regeneram os PNGs em `frontend/public/`

Antes de dar uma mudança como pronta: `make test` e `make lint` passando.

## Convenções

- Domínio, textos da interface e mensagens de erro em português (`limiarizacao`, `fatiamento_intensidade`).
- Dependências: `uv add` no backend, `pnpm add` no frontend.
- Commits: Conventional Commits em português, com escopo quando couber: `feat(backend): ...`, `feat(frontend): ...`, `docs: ...`, `chore: ...`.
- Camadas: `backend/core/` processa (puro, sem HTTP), `backend/api/` só traduz HTTP, `frontend/` só exibe. Processamento de imagem acontece apenas no core.

## Não alterar sem combinar antes

- `projeto.pdf`: enunciado da disciplina.
- `frontend/public/exemplos/` e `frontend/public/testes/`: saída dos scripts; mude o script em `scripts/` e rode o `make` correspondente.
- `uv.lock` e `pnpm-lock.yaml`: só mudam pelos gerenciadores.
- Limite de upload: 20 MB em `backend/core/imagem.py` e 25 MB no proxy (`frontend/next.config.ts`) andam juntos.
- Marcas `[x]` em `docs/CHECKLIST.md`: registram estudo e revisão feitos por pessoas.
- Bloco `nextjs-agent-rules` em `frontend/AGENTS.md`: gerado pelo `next dev`.

## Regras por assunto

A Janela de Agentes aplica estas sozinha. Em outras ferramentas, leia a que corresponde à tarefa:

- Python em `backend/`: `.cursor/rules/backend.mdc`
- TypeScript em `frontend/`: `.cursor/rules/frontend.mdc` (e `frontend/AGENTS.md`)
- Criar um processo (filtro) novo: `.cursor/rules/novo-processo.mdc`

Decisões de projeto (por que cada filtro se comporta como se comporta): `docs/CONTRIBUICAO.md`.
