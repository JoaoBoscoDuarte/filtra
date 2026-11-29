import numpy as np
from pydantic import BaseModel, Field

from core.base import Processo, Resultado, TipoImagem
from core.registro import registrar


class Parametros(BaseModel):
    c: float = Field(
        1.0,
        ge=0.1,
        le=5,
        title="Ganho (c)",
        description="Multiplicador da transformação.",
        json_schema_extra={"step": 0.05},
    )
    gama: float = Field(
        1.0,
        ge=0.1,
        le=5,
        title="Gama (γ)",
        description="γ < 1 clareia a imagem; γ > 1 escurece.",
        json_schema_extra={"step": 0.05},
    )


@registrar
class TransformacaoPotencia(Processo):
    id = "transformacao_potencia"
    nome = "Transformação de potência"
    grupo = "Transformações de intensidade"
    descricao = (
        "s = c · r^γ, com r normalizado em [0, 1]. Corrige brilho e contraste (por canal em RGB)."
    )
    tipos = {TipoImagem.CINZA, TipoImagem.RGB}
    Parametros = Parametros

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, Parametros)
        saida = 255 * params.c * (img.astype(np.float32) / 255) ** params.gama
        return Resultado({"resultado": np.clip(np.rint(saida), 0, 255).astype(np.uint8)})
