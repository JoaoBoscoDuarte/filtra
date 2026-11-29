import math

import numpy as np
from pydantic import BaseModel, Field

from core.base import Processo, Resultado, TipoImagem
from core.registro import registrar

# c que mapeia 255 -> 255
C_PADRAO = 255 / math.log(256)


class Parametros(BaseModel):
    c: float = Field(
        round(C_PADRAO, 2),
        ge=0.1,
        le=100,
        title="Ganho (c)",
        description="s = c · log(1 + r). O padrão leva 255 a 255.",
        json_schema_extra={"step": 0.1},
    )


@registrar
class TransformacaoLog(Processo):
    id = "transformacao_log"
    nome = "Transformação logarítmica"
    grupo = "Transformações de intensidade"
    descricao = (
        "s = c · log(1 + r). Expande tons escuros e comprime tons claros (por canal em RGB)."
    )
    tipos = {TipoImagem.CINZA, TipoImagem.RGB}
    Parametros = Parametros

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, Parametros)
        saida = params.c * np.log1p(img.astype(np.float32))
        return Resultado({"resultado": np.clip(np.rint(saida), 0, 255).astype(np.uint8)})
