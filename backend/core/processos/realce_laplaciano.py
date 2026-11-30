"""Realce por Laplaciano, Gonzalez & Woods, seção 3.6.

O Laplaciano mede quanto cada pixel difere da média dos vizinhos. O núcleo da janela n × n tem 1 em
todos os vizinhos e −(n² − 1) no centro, e é multiplicado por 8 / (n² − 1) para que, em n = 3, seja o
núcleo clássico de 8 vizinhos [[1, 1, 1], [1, −8, 1], [1, 1, 1]] e, em janelas maiores, tenha a
mesma intensidade.

Como o centro é negativo, o realce é g = f − c · ∇²f.
O Laplaciano tem valores negativos e positivos; para exibir, ele é "ajustado": o menor valor vira 0
e o maior vira 255 (a mesma escala nos três canais, em RGB).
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
        le=5,
        title="Ganho (c)",
        description="Quanto do Laplaciano é subtraído da imagem. 0 não muda nada; valores altos exageram as bordas.",
        json_schema_extra={"step": 0.1},
    )
    janela: Janela = 3


def nucleo(n: int) -> np.ndarray:
    k = np.ones((n, n), dtype=np.float32)
    k[n // 2, n // 2] = -(n * n - 1)
    return k * (8 / (n * n - 1))


def ajustar(valores: np.ndarray) -> np.ndarray:
    """Leva [mín, máx] para [0, 255], para exibir grandezas com sinal."""
    minimo, maximo = float(valores.min()), float(valores.max())
    if maximo == minimo:
        return np.zeros(valores.shape, dtype=np.uint8)
    return para_uint8(255 * (valores - minimo) / (maximo - minimo))


@registrar
class RealceLaplaciano(Processo):
    id = "realce_laplaciano"
    nome = "Realce por Laplaciano"
    grupo = "Filtros no espaço"
    ordem = 7
    descricao = (
        "Subtrai da imagem o seu Laplaciano (segunda derivada), multiplicado pelo ganho c: realça "
        "bordas e detalhes finos. O Laplaciano ajustado aparece numa aba à parte (por canal em RGB)."
    )
    tipos = {TipoImagem.CINZA, TipoImagem.RGB}
    Parametros = Parametros

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, Parametros)
        f = img.astype(np.float32)
        lap = cv2.filter2D(f, -1, nucleo(params.janela), borderType=cv2.BORDER_REFLECT_101)
        return Resultado(
            {"resultado": para_uint8(f - params.ganho * lap)},
            auxiliares={"laplaciano": ajustar(lap)},
        )
