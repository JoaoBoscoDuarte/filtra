import base64
from typing import Annotated, Any

import numpy as np
from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from pydantic import BaseModel, ValidationError

from core import registro
from core.base import TipoImagem, TipoImagemInvalido
from core.imagem import ImagemInvalida, ler_imagem, para_png

router = APIRouter()


class ProcessoInfo(BaseModel):
    id: str
    nome: str
    grupo: str
    descricao: str
    tipos: list[str]
    saidas: list[str]
    parametros: dict[str, Any]


class InfoImagem(BaseModel):
    tipo: str
    largura: int
    altura: int


class RespostaProcesso(BaseModel):
    imagens: dict[str, str]  # nome -> PNG em base64
    extras: dict[str, Any]
    auxiliares: dict[str, str]  # nome -> PNG em base64 (espectro, filtro…)
    tempo_ms: float


def _ler_upload(arquivo: UploadFile) -> tuple[np.ndarray, TipoImagem]:
    try:
        return ler_imagem(arquivo.file.read())
    except ImagemInvalida as e:
        raise HTTPException(400, str(e)) from e


@router.get("/saude")
def saude() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/processos", response_model=list[ProcessoInfo])
def listar_processos() -> list[ProcessoInfo]:
    return [
        ProcessoInfo(
            id=p.id,
            nome=p.nome,
            grupo=p.grupo,
            descricao=p.descricao,
            tipos=sorted(t.value for t in p.tipos),
            saidas=list(p.saidas),
            parametros=p.Parametros.model_json_schema(),
        )
        for p in registro.listar()
    ]


@router.post("/imagem/info", response_model=InfoImagem)
def info_imagem(arquivo: Annotated[UploadFile, File()]) -> InfoImagem:
    img, tipo = _ler_upload(arquivo)
    return InfoImagem(tipo=tipo.value, largura=img.shape[1], altura=img.shape[0])


@router.post("/processos/{id}", response_model=RespostaProcesso)
def executar_processo(
    id: str,
    arquivo: Annotated[UploadFile, File()],
    params: Annotated[str, Form()] = "{}",
) -> RespostaProcesso:
    try:
        processo = registro.obter(id)
    except KeyError as e:
        raise HTTPException(404, str(e).strip("'\"")) from e
    try:
        parametros = processo.Parametros.model_validate_json(params or "{}")
    except ValidationError as e:
        raise HTTPException(422, e.errors(include_url=False, include_context=False)) from e
    img, _ = _ler_upload(arquivo)
    try:
        resultado = processo.executar(img, parametros)
    except TipoImagemInvalido as e:
        raise HTTPException(400, str(e)) from e
    return RespostaProcesso(
        imagens={
            nome: base64.b64encode(para_png(a)).decode() for nome, a in resultado.imagens.items()
        },
        extras=resultado.extras,
        auxiliares={
            nome: base64.b64encode(para_png(a)).decode() for nome, a in resultado.auxiliares.items()
        },
        tempo_ms=round(resultado.tempo_ms, 3),
    )
