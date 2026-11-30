from typing import Literal

import numpy as np
from pydantic import BaseModel, Field, model_validator

from core.base import Processo, Resultado, TipoImagem
from core.registro import registrar


class Parametros(BaseModel):
    a: int = Field(
        100, ge=0, le=255, title="Início da faixa (A)", description="Menor intensidade destacada."
    )
    b: int = Field(
        180, ge=0, le=255, title="Fim da faixa (B)", description="Maior intensidade destacada."
    )
    fundo: Literal["preservar", "zerar"] = Field(
        "preservar",
        title="Fundo",
        description="O que fazer com as intensidades fora da faixa: manter como estão ou virar preto.",
    )

    @model_validator(mode="after")
    def _faixa_valida(self) -> "Parametros":
        if self.a > self.b:
            raise ValueError("o início da faixa (A) não pode ser maior que o fim (B)")
        return self


@registrar
class FatiamentoIntensidade(Processo):
    id = "fatiamento_intensidade"
    nome = "Fatiamento por intensidade"
    grupo = "Transformações de intensidade"
    ordem = 5
    descricao = (
        "Destaca (255) as intensidades da faixa [A, B]. O fundo, isto é, o que está fora da faixa, "
        "pode ser preservado ou zerado (por canal em RGB)."
    )
    tipos = {TipoImagem.CINZA, TipoImagem.RGB}
    Parametros = Parametros

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, Parametros)
        dentro = (img >= params.a) & (img <= params.b)
        fundo = img if params.fundo == "preservar" else np.zeros_like(img)
        return Resultado({"resultado": np.where(dentro, np.uint8(255), fundo)})
