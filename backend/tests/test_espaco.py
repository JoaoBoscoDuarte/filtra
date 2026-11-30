import cv2
import numpy as np
import pytest
from pydantic import ValidationError

from core.registro import obter

FILTROS = ["media_gaussiana", "filtro_mediana", "filtro_minimo", "filtro_maximo"]


def rodar(id, img, **kw):
    p = obter(id)
    return p.executar(img, p.Parametros(**kw)).imagens["resultado"]


def janelas(img: np.ndarray, n: int) -> np.ndarray:
    """Todas as vizinhanças n × n do interior (sem borda): forma (H-n+1, W-n+1, n, n)."""
    return np.lib.stride_tricks.sliding_window_view(img, (n, n))


@pytest.fixture
def ruidosa():
    return np.random.default_rng(3).integers(0, 256, (40, 50), dtype=np.uint8)


@pytest.mark.parametrize("nome", ["cinza", "rgb", "preta", "branca", "pixel"])
@pytest.mark.parametrize("id", FILTROS)
def test_formato_e_tipo_preservados(id, nome, imagens):
    saida = rodar(id, imagens[nome])
    assert saida.shape == imagens[nome].shape and saida.dtype == np.uint8


@pytest.mark.parametrize("id", FILTROS)
def test_imagem_constante_nao_muda(id):
    img = np.full((20, 20), 77, dtype=np.uint8)
    assert (rodar(id, img, janela=7) == 77).all()


@pytest.mark.parametrize(
    ("id", "referencia"),
    [("filtro_mediana", np.median), ("filtro_minimo", np.min), ("filtro_maximo", np.max)],
)
@pytest.mark.parametrize("n", [3, 5, 9])
def test_ordem_bate_com_a_definicao_no_interior(id, referencia, n, ruidosa):
    esperado = referencia(janelas(ruidosa, n), axis=(-2, -1))
    m = n // 2
    assert np.array_equal(rodar(id, ruidosa, janela=n)[m:-m, m:-m], esperado)


def test_ordem_por_canal_em_rgb(imagens):
    img = imagens["rgb_aleatoria"]
    saida = rodar("filtro_mediana", img, janela=3)
    for c in range(3):
        assert np.array_equal(saida[..., c], rodar("filtro_mediana", img[..., c].copy(), janela=3))


def test_mediana_remove_ponto_isolado_e_preserva_borda():
    img = np.zeros((15, 15), dtype=np.uint8)
    img[:, 8:] = 200  # borda vertical
    img[3, 3] = 255  # ponto de sal
    saida = rodar("filtro_mediana", img, janela=3)
    assert saida[3, 3] == 0
    assert np.array_equal(
        saida, np.where(np.arange(15) >= 8, 200, 0).astype(np.uint8)[None].repeat(15, 0)
    )


def test_minimo_e_maximo_encolhem_e_crescem_quadrado():
    img = np.zeros((21, 21), dtype=np.uint8)
    img[8:13, 8:13] = 255  # quadrado 5 × 5
    assert (rodar("filtro_maximo", img, janela=3) == 255).sum() == 7 * 7
    assert (rodar("filtro_minimo", img, janela=3) == 255).sum() == 3 * 3
    assert (rodar("filtro_minimo", img, janela=7) == 255).sum() == 0


def test_gaussiana_bate_com_o_nucleo_separavel_no_interior(ruidosa):
    n, sigma = 7, 1.5
    x = np.arange(n) - n // 2
    g = np.exp(-(x**2) / (2 * sigma**2))
    nucleo = np.outer(g, g) / np.outer(g, g).sum()
    esperado = (janelas(ruidosa.astype(np.float64), n) * nucleo).sum(axis=(-2, -1))
    saida = rodar("media_gaussiana", ruidosa, janela=n, sigma=sigma)[3:-3, 3:-3]
    assert np.abs(saida.astype(int) - esperado).max() <= 0.5 + 1e-3  # só o arredondamento final


def test_gaussiana_sigma_maior_suaviza_mais(ruidosa):
    fraca = rodar("media_gaussiana", ruidosa, janela=9, sigma=0.5)
    forte = rodar("media_gaussiana", ruidosa, janela=9, sigma=3)
    assert forte.std() < fraca.std() < ruidosa.std()


def test_gaussiana_preserva_media_aproximada(ruidosa):
    assert abs(rodar("media_gaussiana", ruidosa, janela=5).mean() - ruidosa.mean()) < 1.5


@pytest.mark.parametrize("id", FILTROS)
@pytest.mark.parametrize("janela", [2, 4, 1, 33])
def test_janela_par_ou_fora_da_faixa_e_rejeitada(id, janela):
    with pytest.raises(ValidationError):
        obter(id).Parametros(janela=janela)


def test_mediana_com_opencv_em_janela_grande():
    img = np.random.default_rng(0).integers(0, 256, (64, 64, 3), dtype=np.uint8)
    assert np.array_equal(rodar("filtro_mediana", img, janela=15), cv2.medianBlur(img, 15))
