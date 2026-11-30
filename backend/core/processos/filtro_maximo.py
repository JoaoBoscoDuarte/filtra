import cv2
import numpy as np
from pydantic import BaseModel

from core.base import Processo, Resultado, TipoImagem
from core.processos._comum import Janela
from core.registro import registrar


class Parametros(BaseModel):
    janela: Janela = 3


@registrar
class FiltroMaximo(Processo):
    id = "filtro_maximo"
    nome = "Filtro de máximo"
    grupo = "Filtros no espaço"
    ordem = 4
    descricao = (
        "Troca cada pixel pelo maior valor da vizinhança n × n. Clareia, aumenta regiões claras "
        "e remove pontos pretos (pimenta) (por canal em RGB)."
    )
    tipos = {TipoImagem.CINZA, TipoImagem.RGB}
    Parametros = Parametros

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, Parametros)
        # dilatação com elemento estruturante quadrado = máximo na janela
        kernel = np.ones((params.janela, params.janela), np.uint8)
        saida = cv2.dilate(img, kernel, borderType=cv2.BORDER_REPLICATE)
        return Resultado({"resultado": saida})
