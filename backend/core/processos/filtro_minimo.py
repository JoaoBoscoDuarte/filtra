import cv2
import numpy as np
from pydantic import BaseModel

from core.base import Processo, Resultado, TipoImagem
from core.processos._comum import Janela
from core.registro import registrar


class Parametros(BaseModel):
    janela: Janela = 3


@registrar
class FiltroMinimo(Processo):
    id = "filtro_minimo"
    nome = "Filtro de mínimo"
    grupo = "Filtros no espaço"
    ordem = 3
    descricao = (
        "Troca cada pixel pelo menor valor da vizinhança n × n. Escurece, encolhe regiões claras "
        "e remove pontos brancos (sal) (por canal em RGB)."
    )
    tipos = {TipoImagem.CINZA, TipoImagem.RGB}
    Parametros = Parametros

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, Parametros)
        # erosão com elemento estruturante quadrado = mínimo na janela
        kernel = np.ones((params.janela, params.janela), np.uint8)
        saida = cv2.erode(img, kernel, borderType=cv2.BORDER_REPLICATE)
        return Resultado({"resultado": saida})
