import numpy as np
from pydantic import BaseModel

from core.base import Processo, Resultado, TipoImagem
from core.registro import registrar


class Parametros(BaseModel):
    pass


def histograma(img: np.ndarray) -> np.ndarray:
    return np.bincount(img.ravel(), minlength=256)


@registrar
class EqualizacaoHistograma(Processo):
    id = "equalizacao_histograma"
    nome = "Equalização de histograma"
    grupo = "Transformações de intensidade"
    ordem = 4
    descricao = (
        "s_k = (L − 1) · Σ p(r_j), a distribuição acumulada dos níveis: espalha os tons por toda a "
        "faixa 0–255 e aumenta o contraste. Só para imagens em cinza."
    )
    tipos = {TipoImagem.CINZA}
    Parametros = Parametros

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        antes = histograma(img)
        # transformação do Gonzalez (eq. 3.3-8): T(r_k) = (L − 1) · CDF(r_k), arredondada
        cdf = np.cumsum(antes) / img.size
        transformacao = np.rint(255 * cdf).astype(np.uint8)
        saida = transformacao[img]
        return Resultado(
            {"resultado": saida},
            extras={
                "histograma_original": antes.tolist(),
                "histograma_resultado": histograma(saida).tolist(),
                "transformacao": transformacao.tolist(),
            },
        )
