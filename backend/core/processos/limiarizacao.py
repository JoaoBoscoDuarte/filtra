import cv2
import numpy as np
from pydantic import BaseModel, Field

from core.base import Processo, Resultado, TipoImagem
from core.registro import registrar


class Parametros(BaseModel):
    k: int = Field(
        128,
        ge=0,
        le=255,
        title="Limiar (k)",
        description="Pixels acima de k viram 255; os demais, 0.",
    )


@registrar
class Limiarizacao(Processo):
    id = "limiarizacao"
    nome = "Limiarização"
    grupo = "Transformações de intensidade"
    descricao = "Binariza a imagem: intensidades acima do limiar k viram branco, as demais viram preto (por canal em RGB)."
    tipos = {TipoImagem.CINZA, TipoImagem.RGB}
    Parametros = Parametros

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, Parametros)
        _, saida = cv2.threshold(img, params.k, 255, cv2.THRESH_BINARY)
        return Resultado({"resultado": saida})
