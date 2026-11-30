"""Filtro adaptativo de mediana, Gonzalez & Woods, seção 5.3.3.

Em cada pixel a janela começa em 3 × 3 e cresce (5 × 5, 7 × 7…) até Smax. Com z_min, z_med e z_max a
menor, a mediana e a maior intensidade da janela e z a do próprio pixel:

  Nível A: se z_min < z_med < z_max, a mediana não é um impulso: vai para o nível B.
           Senão, aumenta a janela e repete. Passou de Smax: devolve z_med.
  Nível B: se z_min < z < z_max, o pixel não é um impulso: devolve z. Senão devolve z_med.

Assim o filtro só troca o pixel quando ele parece ruído, preservando detalhes que a mediana comum
apagaria, e usa janelas maiores só onde o ruído é denso.

Calculado para a imagem toda, um tamanho de janela por vez, e só nos pixels que ainda não decidiram.
Nas bordas a vizinhança é completada replicando o pixel da borda. Por canal em RGB.
"""

import cv2
import numpy as np
from pydantic import BaseModel

from core.base import Processo, Resultado, TipoImagem
from core.processos._comum import JanelaMaxima
from core.registro import registrar


class Parametros(BaseModel):
    janela_maxima: JanelaMaxima = 7


def _canal(c: np.ndarray, smax: int) -> np.ndarray:
    saida = np.empty_like(c)
    pendente = np.ones(c.shape, dtype=bool)
    zmed = c
    for n in range(3, smax + 1, 2):
        janela = np.ones((n, n), dtype=np.uint8)
        zmin = cv2.erode(c, janela, borderType=cv2.BORDER_REPLICATE)
        zmax = cv2.dilate(c, janela, borderType=cv2.BORDER_REPLICATE)
        zmed = cv2.medianBlur(c, n)
        nivel_a = (zmed > zmin) & (zmed < zmax)
        nivel_b = (c > zmin) & (c < zmax)
        decide = pendente & nivel_a
        saida[decide] = np.where(nivel_b, c, zmed)[decide]
        pendente &= ~nivel_a
        if not pendente.any():
            return saida
    saida[pendente] = zmed[pendente]  # passou de Smax
    return saida


@registrar
class MedianaAdaptativa(Processo):
    id = "mediana_adaptativa"
    nome = "Mediana adaptativa"
    grupo = "Filtros no espaço"
    ordem = 5
    descricao = (
        "Mediana cuja janela cresce até Smax conforme o ruído e que só troca o pixel quando ele "
        "parece um impulso (sal ou pimenta). Remove ruído denso sem borrar o resto (por canal em RGB)."
    )
    tipos = {TipoImagem.CINZA, TipoImagem.RGB}
    Parametros = Parametros

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, Parametros)
        if img.ndim == 2:
            return Resultado({"resultado": _canal(img, params.janela_maxima)})
        canais = [_canal(np.ascontiguousarray(img[..., c]), params.janela_maxima) for c in range(3)]
        return Resultado({"resultado": np.dstack(canais)})
