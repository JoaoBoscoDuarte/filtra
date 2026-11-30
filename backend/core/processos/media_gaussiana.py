import cv2
import numpy as np
from pydantic import BaseModel, Field

from core.base import Processo, Resultado, TipoImagem
from core.processos._comum import Janela, para_uint8
from core.registro import registrar


class Parametros(BaseModel):
    sigma: float = Field(
        1.0,
        ge=0.1,
        le=10,
        title="Desvio padrão (σ)",
        description="Quanto maior, mais forte a suavização. A janela deve ter ≈ 6σ para conter a gaussiana.",
        json_schema_extra={"step": 0.1},
    )
    janela: Janela = 5


@registrar
class MediaGaussiana(Processo):
    id = "media_gaussiana"
    nome = "Média gaussiana"
    grupo = "Filtros no espaço"
    ordem = 1
    descricao = (
        "Média ponderada da vizinhança com pesos de uma gaussiana de desvio σ: suaviza a imagem "
        "e reduz ruído gaussiano, borrando as bordas (por canal em RGB)."
    )
    tipos = {TipoImagem.CINZA, TipoImagem.RGB}
    Parametros = Parametros

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, Parametros)
        n = params.janela
        # em ponto flutuante: o caminho de 8 bits do OpenCV usa um núcleo em ponto fixo e erra até 1 nível
        saida = cv2.GaussianBlur(
            img.astype(np.float32),
            (n, n),
            sigmaX=params.sigma,
            sigmaY=params.sigma,
            borderType=cv2.BORDER_REFLECT_101,
        )
        return Resultado({"resultado": para_uint8(saida)})
