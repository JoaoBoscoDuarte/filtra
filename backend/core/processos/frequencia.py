"""Filtros no domínio da frequência: passa-baixa e passa-alta, gaussianos e de Butterworth.

Roteiro do Gonzalez & Woods (cap. 4):
1. preencher a imagem M × N até P × Q ≥ 2M × 2N (evita o erro de "dar a volta" da convolução circular);
2. calcular a DFT e centralizá-la (frequência zero no meio);
3. multiplicar por H(u, v), que só depende da distância D(u, v) ao centro;
4. voltar com a DFT inversa, ficar com a parte real e recortar o canto M × N.

O preenchimento usa reflexão em vez de zeros para não escurecer as bordas no passa-baixa.
A DFT é a do OpenCV em float32, um canal por vez (bem mais rápida que a do NumPy).
Os espectros exibidos vêm de uma versão reduzida da imagem, com D₀ reduzido na mesma proporção.
Em RGB o filtro é aplicado em cada canal; os espectros exibidos são os da luminância.
"""

from collections.abc import Callable

import cv2
import numpy as np
from pydantic import BaseModel, Field

from core.base import Processo, Resultado, TipoImagem
from core.processos._comum import para_uint8
from core.registro import registrar

Corte = Field(
    40.0,
    ge=1,
    le=300,
    title="Frequência de corte (D₀)",
    description="Distância ao centro do espectro, em amostras da DFT, onde o filtro atinge o ponto de corte.",
    json_schema_extra={"step": 1},
)
Ordem = Field(
    2,
    ge=1,
    le=10,
    title="Ordem (n)",
    description="Quanto maior, mais abrupta a transição; ordens altas se aproximam do filtro ideal.",
)


def distancias(p: int, q: int) -> np.ndarray:
    """D(u, v) até o centro de um espectro P × Q centralizado (para exibir o filtro)."""
    u = np.arange(p, dtype=np.float32) - p // 2
    v = np.arange(q, dtype=np.float32) - q // 2
    return np.hypot(u[:, None], v[None, :])


def _tamanho_preenchido(m: int, n: int) -> tuple[int, int]:
    """P ≥ 2M e Q ≥ 2N, arredondados para tamanhos em que a DFT é rápida."""
    return cv2.getOptimalDFTSize(2 * m), cv2.getOptimalDFTSize(2 * n)


def _filtrar_canal(c: np.ndarray, filtro: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Filtra um canal M × N com H já no layout da DFT (sem centralizar). Devolve g(x, y) e F(u, v)."""
    m, n = c.shape
    p, q = filtro.shape
    pad = cv2.copyMakeBorder(c.astype(np.float32), 0, p - m, 0, q - n, cv2.BORDER_REFLECT)
    f = cv2.dft(pad, flags=cv2.DFT_COMPLEX_OUTPUT)  # P × Q × 2 (real, imaginária)
    g = cv2.idft(f * filtro[..., None], flags=cv2.DFT_SCALE | cv2.DFT_REAL_OUTPUT)
    return g[:m, :n], f


def _log_magnitude(f: np.ndarray) -> np.ndarray:
    """log(1 + |F|) centralizado e normalizado para 0–255, para exibir."""
    mag = np.log1p(np.fft.fftshift(cv2.magnitude(f[..., 0], f[..., 1])))
    return para_uint8(255 * mag / max(float(mag.max()), 1e-12))


LADO_ESPECTRO = 512  # os espectros exibidos são calculados numa versão reduzida da imagem


def filtrar(
    img: np.ndarray, h: Callable[[np.ndarray, float], np.ndarray], reescalar: bool = False
) -> Resultado:
    """Aplica H(D, escala) à imagem. A escala (≤ 1) reduz D₀ junto com a imagem nos espectros
    exibidos, para o filtro manter a mesma posição relativa no espectro.

    Com reescalar, o resultado é levado de [mín, máx] para [0, 255] (a mesma faixa nos três canais,
    para não alterar as cores relativas); sem, os valores fora de 0–255 são só recortados."""
    m, n = img.shape[:2]
    p, q = _tamanho_preenchido(m, n)
    h_centralizado = h(distancias(p, q), 1.0).astype(np.float32)
    filtro = np.fft.ifftshift(h_centralizado)
    canais = [img] if img.ndim == 2 else [img[..., i] for i in range(3)]
    g = np.dstack([_filtrar_canal(c, filtro)[0] for c in canais])
    if reescalar:
        minimo, maximo = float(g.min()), float(g.max())
        g = (g - minimo) * (255 / (maximo - minimo)) if maximo > minimo else np.zeros_like(g)
    saida = para_uint8(g[..., 0] if img.ndim == 2 else g)

    # espectros só para exibir: luminância reduzida para no máximo LADO_ESPECTRO de lado
    lum = img if img.ndim == 2 else cv2.cvtColor(img, cv2.COLOR_RGB2GRAY)
    escala = min(1.0, LADO_ESPECTRO / max(m, n))
    if escala < 1:
        lum = cv2.resize(lum, None, fx=escala, fy=escala, interpolation=cv2.INTER_AREA)
    if escala < 1:
        pe, qe = _tamanho_preenchido(*lum.shape)
        h_exibido = h(distancias(pe, qe), escala).astype(np.float32)
    else:
        h_exibido = h_centralizado  # imagem já pequena: o filtro exibido é o mesmo
    _, f = _filtrar_canal(lum, np.fft.ifftshift(h_exibido))
    return Resultado(
        {"resultado": saida},
        auxiliares={
            "espectro": _log_magnitude(f),
            "filtro": para_uint8(255 * h_exibido),
            "espectro_filtrado": _log_magnitude(f * np.fft.ifftshift(h_exibido)[..., None]),
        },
    )


def h_gaussiano_pb(d: np.ndarray, d0: float) -> np.ndarray:
    return np.exp(-(d**2) / (2 * d0**2))


def h_butterworth_pb(d: np.ndarray, d0: float, n: int) -> np.ndarray:
    return 1 / (1 + (d / d0) ** (2 * n))


class ParametrosGaussiano(BaseModel):
    corte: float = Corte


class ParametrosButterworth(BaseModel):
    corte: float = Corte
    ordem: int = Ordem


Reescalar = Field(
    True,
    title="Reescalar para 0–255",
    description="O passa-alta remove a média e gera valores negativos e pequenos. Reescalado, o mínimo vira preto e o máximo branco (bordas visíveis sobre cinza); desligado, os valores são só recortados (quase tudo preto).",
)


class ParametrosGaussianoPA(ParametrosGaussiano):
    reescalar: bool = Reescalar


class ParametrosButterworthPA(ParametrosButterworth):
    reescalar: bool = Reescalar


class _Frequencia(Processo):
    grupo = "Filtros na frequência"
    tipos = {TipoImagem.CINZA, TipoImagem.RGB}


@registrar
class PassaBaixaGaussiano(_Frequencia):
    id = "passa_baixa_gaussiano"
    nome = "Passa-baixa gaussiano"
    ordem = 1
    descricao = "H = e^(−D²/2D₀²). Atenua as frequências altas: suaviza a imagem sem anéis."
    Parametros = ParametrosGaussiano

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, ParametrosGaussiano)
        return filtrar(img, lambda d, e: h_gaussiano_pb(d, params.corte * e))


@registrar
class PassaAltaGaussiano(_Frequencia):
    id = "passa_alta_gaussiano"
    nome = "Passa-alta gaussiano"
    ordem = 2
    descricao = (
        "H = 1 − e^(−D²/2D₀²). Remove as frequências baixas: sobram bordas e detalhes finos."
    )
    Parametros = ParametrosGaussianoPA

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, ParametrosGaussianoPA)
        h = lambda d, e: 1 - h_gaussiano_pb(d, params.corte * e)  # noqa: E731
        return filtrar(img, h, params.reescalar)


@registrar
class PassaBaixaButterworth(_Frequencia):
    id = "passa_baixa_butterworth"
    nome = "Passa-baixa de Butterworth"
    ordem = 3
    descricao = "H = 1 / (1 + (D/D₀)^2n). Suaviza; a ordem n controla quão abrupto é o corte."
    Parametros = ParametrosButterworth

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, ParametrosButterworth)
        return filtrar(img, lambda d, e: h_butterworth_pb(d, params.corte * e, params.ordem))


@registrar
class PassaAltaButterworth(_Frequencia):
    id = "passa_alta_butterworth"
    nome = "Passa-alta de Butterworth"
    ordem = 4
    descricao = "H = 1 / (1 + (D₀/D)^2n). Realça bordas; a ordem n controla quão abrupto é o corte."
    Parametros = ParametrosButterworthPA

    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        assert isinstance(params, ParametrosButterworthPA)
        # 1 − H_pb, que é igual a 1 / (1 + (D₀/D)^2n) e vale 0 no centro (D = 0)
        h = lambda d, e: 1 - h_butterworth_pb(d, params.corte * e, params.ordem)  # noqa: E731
        return filtrar(img, h, params.reescalar)
