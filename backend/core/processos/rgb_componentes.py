import cv2
import numpy as np
from pydantic import BaseModel

from core.base import Processo, Resultado, TipoImagem
from core.registro import registrar


class Parametros(BaseModel):
    pass


@registrar
class RgbComponentes(Processo):
    id = "rgb_componentes"
    nome = "Componentes RGB"
    grupo = "Decomposição de cores"
    ordem = 1
    saidas = ("R", "G", "B")
    descricao = (
        "Separa a imagem colorida nos canais vermelho, verde e azul, cada um em escala de cinza."
    )
    tipos = {TipoImagem.RGB}
    Parametros = Parametros

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        r, g, b = cv2.split(img)
        return Resultado({"R": r, "G": g, "B": b})
