import numpy as np
from pydantic import BaseModel, Field

from core.base import Processo, Resultado, TipoImagem
from core.processos._comum import Semente, gerador, para_uint8
from core.registro import registrar


class Parametros(BaseModel):
    desvio: float = Field(
        20.0,
        ge=0,
        le=100,
        title="Intensidade (σ)",
        description="Desvio padrão do ruído, em níveis de cinza. 0 não muda nada.",
        json_schema_extra={"step": 1},
    )
    media: float = Field(
        0.0,
        ge=-100,
        le=100,
        title="Média (μ)",
        description="Centro da distribuição: positiva clareia, negativa escurece; 0 é ruído sem viés.",
        json_schema_extra={"step": 1},
    )
    semente: Semente = 0


@registrar
class RuidoGaussiano(Processo):
    id = "ruido_gaussiano"
    nome = "Ruído gaussiano"
    grupo = "Ruídos"
    descricao = (
        "Soma a cada pixel um valor sorteado de uma normal N(μ, σ²) e recorta em 0–255. "
        "Em RGB cada canal recebe um sorteio independente."
    )
    tipos = {TipoImagem.CINZA, TipoImagem.RGB}
    Parametros = Parametros

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, Parametros)
        ruido = gerador(params.semente).normal(params.media, params.desvio, img.shape)
        return Resultado({"resultado": para_uint8(img.astype(np.float64) + ruido)})
