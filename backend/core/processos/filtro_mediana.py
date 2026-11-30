import cv2
import numpy as np
from pydantic import BaseModel

from core.base import Processo, Resultado, TipoImagem
from core.processos._comum import Janela
from core.registro import registrar


class Parametros(BaseModel):
    janela: Janela = 3


@registrar
class FiltroMediana(Processo):
    id = "filtro_mediana"
    nome = "Filtro de mediana"
    grupo = "Filtros no espaço"
    ordem = 2
    descricao = (
        "Troca cada pixel pela mediana da vizinhança n × n. Remove ruído impulsivo (sal e pimenta) "
        "preservando bordas (por canal em RGB)."
    )
    tipos = {TipoImagem.CINZA, TipoImagem.RGB}
    Parametros = Parametros

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, Parametros)
        return Resultado({"resultado": cv2.medianBlur(img, params.janela)})
