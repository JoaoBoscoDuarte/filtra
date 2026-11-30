"""Máscara de aguçamento (unsharp masking) e filtragem high-boost, Gonzalez & Woods, seção 3.6.

    máscara(x, y) = f(x, y) − f_suave(x, y)        (os detalhes que o borrão removeu)
    g(x, y)       = f(x, y) + k · máscara(x, y)

com k = 1 é a máscara de aguçamento; com k > 1, high-boost. A suavização é uma gaussiana cujo σ
sai da janela pela mesma regra do OpenCV, σ = 0,3·((n − 1)/2 − 1) + 0,8, então um só controle (a
janela) define a escala dos detalhes realçados.
"""

import cv2
import numpy as np
from pydantic import BaseModel, Field

from core.base import Processo, Resultado, TipoImagem
from core.processos._comum import Janela, para_uint8
from core.registro import registrar


class Parametros(BaseModel):
    ganho: float = Field(
        1.0,
        ge=0,
        le=10,
        title="Ganho (k)",
        description="Quanto da máscara é somado à imagem: 0 não muda nada, 1 é o aguçamento clássico, acima de 1 realça mais (high-boost).",
        json_schema_extra={"step": 0.1},
    )
    janela: Janela = 5


def sigma_da_janela(n: int) -> float:
    return 0.3 * ((n - 1) * 0.5 - 1) + 0.8


@registrar
class MascaraAgucamento(Processo):
    id = "mascara_agucamento"
    nome = "Máscara de aguçamento"
    grupo = "Filtros no espaço"
    ordem = 6
    descricao = (
        "Soma à imagem os seus detalhes (a imagem menos uma versão borrada), multiplicados pelo "
        "ganho k: realça bordas e texturas (por canal em RGB)."
    )
    tipos = {TipoImagem.CINZA, TipoImagem.RGB}
    Parametros = Parametros

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, Parametros)
        n = params.janela
        f = img.astype(np.float32)
        suave = cv2.GaussianBlur(
            f, (n, n), sigmaX=sigma_da_janela(n), borderType=cv2.BORDER_REFLECT_101
        )
        mascara = f - suave
        return Resultado(
            {"resultado": para_uint8(f + params.ganho * mascara)},
            # a máscara tem valores negativos: é exibida somada a 128 (cinza médio = sem detalhe)
            auxiliares={"mascara": para_uint8(128 + mascara)},
        )
