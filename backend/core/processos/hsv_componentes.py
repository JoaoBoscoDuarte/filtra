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
    descricao = (
        "Separa a imagem colorida em matiz (H), saturação (S) e valor (V), "
        "cada um em escala de cinza. O matiz é reescalado de 0–179 para 0–255 só para exibição."
    )
    tipos = {TipoImagem.RGB}
    Parametros = Parametros

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        h, s, v = cv2.split(cv2.cvtColor(img, cv2.COLOR_RGB2HSV))
        # OpenCV guarda H em 0–179 (cabe em uint8); reescala para usar toda a faixa ao exibir
        h = np.round(h.astype(np.float32) * 255 / 179).astype(np.uint8)
        return Resultado({"H": h, "S": s, "V": v})
