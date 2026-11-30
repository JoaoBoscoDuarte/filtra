import cv2
import numpy as np
import pytest

from core.base import TipoImagem, TipoImagemInvalido
from core.registro import obter


def test_rgb_recompoe_a_original(imagens):
    p = obter("rgb_componentes")
    r = p.executar(imagens["rgb"], p.Parametros())
    assert list(r.imagens) == ["R", "G", "B"]
    assert all(c.ndim == 2 and c.dtype == np.uint8 for c in r.imagens.values())
    assert np.array_equal(np.dstack(list(r.imagens.values())), imagens["rgb"])


def test_hsv_bate_com_opencv(imagens):
    p = obter("hsv_componentes")
    img = imagens["rgb_aleatoria"]
    r = p.executar(img, p.Parametros())
    _, s, v = cv2.split(cv2.cvtColor(img, cv2.COLOR_RGB2HSV))
    assert np.array_equal(r.imagens["S"], s)
    assert np.array_equal(r.imagens["V"], v)
    # matiz pela definição, em graus, comparado de forma circular (0° = 360°)
    rgb = img.astype(np.float64) / 255
    mx, mn = rgb.max(-1), rgb.min(-1)
    d = np.where(mx > mn, mx - mn, 1)
    r_, g_, b_ = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    graus = 60 * np.where(
        mx == r_, ((g_ - b_) / d) % 6, np.where(mx == g_, (b_ - r_) / d + 2, (r_ - g_) / d + 4)
    )
    erro = np.abs(r.imagens["H"].astype(np.float64) * 360 / 255 - graus)
    erro = np.minimum(erro, 360 - erro)[mx > mn]
    assert erro.max() < 1.0  # meio passo da escala 0–255 (≈ 0,7°) mais arredondamento


def test_hsv_de_cores_conhecidas():
    p = obter("hsv_componentes")
    vermelho = np.zeros((2, 2, 3), dtype=np.uint8)
    vermelho[..., 0] = 255
    r = p.executar(vermelho, p.Parametros())
    assert (
        (r.imagens["H"] == 0).all()
        and (r.imagens["S"] == 255).all()
        and (r.imagens["V"] == 255).all()
    )


@pytest.mark.parametrize("id", ["rgb_componentes", "hsv_componentes"])
def test_recusa_cinza(id, imagens):
    p = obter(id)
    assert p.tipos == {TipoImagem.RGB}
    with pytest.raises(TipoImagemInvalido):
        p.executar(imagens["cinza"], p.Parametros())


def test_mede_tempo(imagens):
    p = obter("rgb_componentes")
    assert p.executar(imagens["rgb"], p.Parametros()).tempo_ms > 0
