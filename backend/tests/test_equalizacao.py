import numpy as np
import pytest

from core.base import TipoImagemInvalido
from core.registro import obter


def rodar(img):
    p = obter("equalizacao_histograma")
    return p.executar(img, p.Parametros())


def test_bate_com_a_formula_do_livro():
    img = np.random.default_rng(0).integers(60, 140, (50, 70), dtype=np.uint8)
    r = rodar(img)
    p = np.bincount(img.ravel(), minlength=256) / img.size
    esperado = np.rint(255 * np.cumsum(p)).astype(np.uint8)[img]
    assert np.array_equal(r.imagens["resultado"], esperado)


def test_espalha_baixo_contraste_por_toda_a_faixa():
    img = np.random.default_rng(1).integers(100, 151, (80, 80), dtype=np.uint8)
    saida = rodar(img).imagens["resultado"]
    assert saida.max() == 255 and saida.min() < 10
    # o histograma equalizado é aproximadamente uniforme: cada quarto da faixa tem ≈ 25 % dos pixels
    quartos = np.histogram(saida, bins=4, range=(0, 256))[0] / saida.size
    assert np.abs(quartos - 0.25).max() < 0.05


def test_extras_histogramas_e_transformacao():
    img = np.random.default_rng(2).integers(0, 256, (40, 40), dtype=np.uint8)
    e = rodar(img).extras
    assert (
        len(e["histograma_original"])
        == len(e["histograma_resultado"])
        == len(e["transformacao"])
        == 256
    )
    assert sum(e["histograma_original"]) == sum(e["histograma_resultado"]) == img.size
    assert np.all(np.diff(e["transformacao"]) >= 0)  # T é monótona


def test_so_aceita_cinza(imagens):
    with pytest.raises(TipoImagemInvalido):
        rodar(imagens["rgb"])
