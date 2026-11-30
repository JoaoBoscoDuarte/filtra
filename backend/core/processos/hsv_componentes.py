import cv2
import numpy as np
from pydantic import BaseModel

from core.base import Processo, Resultado, TipoImagem
from core.registro import registrar


class Parametros(BaseModel):
    pass


@registrar
class HsvComponentes(Processo):
    id = "hsv_componentes"
    nome = "Componentes HSV"
    grupo = "Decomposição de cores"
    ordem = 2
    saidas = ("H", "S", "V")
    descricao = (
        "Separa a imagem colorida em matiz (H), saturação (S) e valor (V), "
        "cada um em escala de cinza. O matiz (0° a 360°) é levado para 0–255 para ser exibido."
    )
    tipos = {TipoImagem.RGB}
    Parametros = Parametros

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        # S e V em 8 bits já são exatos: V = max(R, G, B) e S = 255 · (max − min) / max
        _, s, v = cv2.split(cv2.cvtColor(img, cv2.COLOR_RGB2HSV))
        # Em 8 bits o OpenCV guarda H em passos de 2° (0–179). Em ponto flutuante ele devolve H em
        # graus (0–360), que levamos direto para 0–255: 256 níveis e erro abaixo de 1°.
        graus = cv2.cvtColor(img.astype(np.float32) / 255, cv2.COLOR_RGB2HSV)[..., 0]
        h = np.round(graus * 255 / 360).astype(np.int32) % 256
        return Resultado({"H": h.astype(np.uint8), "S": s, "V": v})
