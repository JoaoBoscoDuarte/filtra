.PHONY: setup dev backend frontend test lint exemplos

setup: ## instala as dependências do backend (uv) e do frontend (pnpm)
	cd backend && uv sync
	cd frontend && pnpm install

dev: ## sobe API (:8000) e interface (:3000) juntas
	$(MAKE) -j2 backend frontend

backend:
	cd backend && uv run uvicorn api.main:app --reload --port 8000

frontend:
	cd frontend && pnpm dev

test: ## testes do backend
	cd backend && uv run pytest -q

lint: ## ruff, mypy, eslint e tsc
	cd backend && uv run ruff check . && uv run ruff format --check . && uv run mypy
	cd frontend && pnpm lint && pnpm exec tsc --noEmit

exemplos: ## regenera as imagens de exemplo da home
	cd backend && PYTHONPATH=. uv run --with scikit-image python ../scripts/gerar_exemplos.py
