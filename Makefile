.PHONY: setup dev backend frontend test lint exemplos imagens-teste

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

exemplos: ## regenera as imagens de exemplo (frontend/public/exemplos)
	cd backend && PYTHONPATH=. uv run python ../scripts/gerar_exemplos.py

imagens-teste: ## regenera as imagens de teste (frontend/public/testes)
	cd backend && PYTHONPATH=. uv run python ../scripts/gerar_imagens_teste.py
	# fotos clássicas: usa o scikit-image só durante o script, sem virar dependência do projeto
	cd backend && PYTHONPATH=. uv run --with scikit-image python ../scripts/gerar_fotos_teste.py
