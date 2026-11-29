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
    h, s, v = cv2.split(cv2.cvtColor(img, cv2.COLOR_RGB2HSV))
    assert np.array_equal(r.imagens["S"], s)
    assert np.array_equal(r.imagens["V"], v)
    assert (
        r.imagens["H"].max() <= 255
        and np.abs(r.imagens["H"].astype(int) - h.astype(float) * 255 / 179).max() <= 1
    )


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
