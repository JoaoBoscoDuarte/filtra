from fastapi import FastAPI

import core.processos  # noqa: F401  (registra os processos)
from api.rotas import router

app = FastAPI(title="filtra", description="API de processamento digital de imagens")
app.include_router(router, prefix="/api")
