"""Gradiente de Sobel, Gonzalez & Woods, seção 3.6.

Gx e Gy são as derivadas horizontal e vertical (o núcleo de Sobel 3 × 3 é o da janela 3; janelas
maiores usam os núcleos ampliados do OpenCV). A magnitude √(Gx² + Gy²) é o gradiente exibido,
levada de [0, máx] para [0, 255]. Gx e Gy também são exibidos, ajustados com 128 = derivada zero.
Em RGB cada canal é tratado separadamente, com a mesma escala nos três.
"""

import cv2
import numpy as np
from pydantic import BaseModel

from core.base import Processo, Resultado, TipoImagem
from core.processos._comum import Janela, para_uint8
from core.registro import registrar


class Parametros(BaseModel):
    janela: Janela = 3


def _escala(valores: np.ndarray, maximo: float) -> np.ndarray:
    return para_uint8(255 * valores / maximo) if maximo > 0 else np.zeros(valores.shape, np.uint8)


@registrar
class GradienteSobel(Processo):
    id = "gradiente_sobel"
    nome = "Gradiente de Sobel"
    grupo = "Filtros no espaço"
    ordem = 8
    descricao = (
        "Magnitude do gradiente √(Gx² + Gy²) calculado com o operador de Sobel: onde a intensidade "
        "muda depressa (as bordas) fica claro, e onde é uniforme fica escuro (por canal em RGB)."
    )
    tipos = {TipoImagem.CINZA, TipoImagem.RGB}
    Parametros = Parametros

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, Parametros)
        n = params.janela
        f = img.astype(np.float32)
        gx = cv2.Sobel(f, cv2.CV_32F, 1, 0, ksize=n, borderType=cv2.BORDER_REFLECT_101)
        gy = cv2.Sobel(f, cv2.CV_32F, 0, 1, ksize=n, borderType=cv2.BORDER_REFLECT_101)
        magnitude = np.hypot(gx, gy)
        maior_derivada = max(float(np.abs(gx).max()), float(np.abs(gy).max()))
        return Resultado(
            {"resultado": _escala(magnitude, float(magnitude.max()))},
            auxiliares={
                "gx": para_uint8(128 + 127 * gx / maior_derivada)
                if maior_derivada > 0
                else np.full(img.shape, 128, np.uint8),
                "gy": para_uint8(128 + 127 * gy / maior_derivada)
                if maior_derivada > 0
                else np.full(img.shape, 128, np.uint8),
            },
        )
