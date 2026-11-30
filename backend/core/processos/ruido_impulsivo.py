"""Ruídos impulsivos: sal (255), pimenta (0) e sal e pimenta."""

import numpy as np
from pydantic import BaseModel, Field

from core.base import Processo, Resultado, TipoImagem
from core.processos._comum import Semente, gerador
from core.registro import registrar

Densidade = Field(
    0.05,
    ge=0,
    le=0.5,
    title="Densidade",
    description="Fração dos pixels atingidos (0,05 = 5 %).",
    json_schema_extra={"step": 0.01},
)


def _impulsos(img: np.ndarray, densidade: float, prop_sal: float, semente: int) -> np.ndarray:
    """Sorteia uma posição por pixel; em RGB o mesmo pixel vira branco ou preto nos três canais."""
    u = gerador(semente).random(img.shape[:2])
    saida = img.copy()
    saida[u < densidade * prop_sal] = 255
    saida[(u >= densidade * prop_sal) & (u < densidade)] = 0
    return saida


class ParametrosSimples(BaseModel):
    densidade: float = Densidade
    semente: Semente = 0


class ParametrosSalPimenta(BaseModel):
    densidade: float = Densidade
    proporcao_sal: float = Field(
        0.5,
        ge=0,
        le=1,
        title="Proporção de sal",
        description="Como os pixels atingidos se dividem: 0 = só pimenta, 0,5 = metade de cada, 1 = só sal.",
        json_schema_extra={"step": 0.05},
    )
    semente: Semente = 0


@registrar
class RuidoSal(Processo):
    id = "ruido_sal"
    nome = "Ruído sal"
    grupo = "Ruídos"
    descricao = "Pixels sorteados viram branco (255). A densidade é a fração de pixels atingidos."
    tipos = {TipoImagem.CINZA, TipoImagem.RGB}
    Parametros = ParametrosSimples

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, ParametrosSimples)
        return Resultado({"resultado": _impulsos(img, params.densidade, 1.0, params.semente)})


@registrar
class RuidoPimenta(Processo):
    id = "ruido_pimenta"
    nome = "Ruído pimenta"
    grupo = "Ruídos"
    descricao = "Pixels sorteados viram preto (0). A densidade é a fração de pixels atingidos."
    tipos = {TipoImagem.CINZA, TipoImagem.RGB}
    Parametros = ParametrosSimples

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, ParametrosSimples)
        return Resultado({"resultado": _impulsos(img, params.densidade, 0.0, params.semente)})


@registrar
class RuidoSalPimenta(Processo):
    id = "ruido_sal_pimenta"
    nome = "Ruído sal e pimenta"
    grupo = "Ruídos"
    descricao = "Pixels sorteados viram branco ou preto. A proporção de sal define a distribuição entre os dois."
    tipos = {TipoImagem.CINZA, TipoImagem.RGB}
    Parametros = ParametrosSalPimenta

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, ParametrosSalPimenta)
        saida = _impulsos(img, params.densidade, params.proporcao_sal, params.semente)
        return Resultado({"resultado": saida})
