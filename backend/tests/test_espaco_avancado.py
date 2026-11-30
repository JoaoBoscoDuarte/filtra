"""Mediana adaptativa, máscara de aguçamento, Laplaciano e Sobel contra referências escritas à mão."""

import numpy as np
import pytest
from pydantic import ValidationError

from core.processos.mascara_agucamento import sigma_da_janela
from core.processos.realce_laplaciano import nucleo
from core.registro import obter


def executar(id, img, **kw):
    p = obter(id)
    return p.executar(img, p.Parametros(**kw))


def janelas(img: np.ndarray, n: int) -> np.ndarray:
    return np.lib.stride_tricks.sliding_window_view(img.astype(np.float64), (n, n))


def interior(a: np.ndarray, n: int) -> np.ndarray:
    m = n // 2
    return a[m:-m, m:-m]


@pytest.fixture
def degrau():
    """Borda vertical 40 | 200: 24 linhas, 32 colunas."""
    img = np.full((24, 32), 40, dtype=np.uint8)
    img[:, 16:] = 200
    return img


@pytest.fixture
def aleatoria():
    return np.random.default_rng(5).integers(0, 256, (30, 34), dtype=np.uint8)


IDS = ["mediana_adaptativa", "mascara_agucamento", "realce_laplaciano", "gradiente_sobel"]


@pytest.mark.parametrize("id", IDS)
@pytest.mark.parametrize("nome", ["cinza", "rgb", "preta", "branca", "pixel"])
def test_formato_e_tipo_preservados(id, nome, imagens):
    r = executar(id, imagens[nome])
    saida = r.imagens["resultado"]
    assert saida.shape == imagens[nome].shape and saida.dtype == np.uint8
    for aux in r.auxiliares.values():
        assert aux.shape == imagens[nome].shape and aux.dtype == np.uint8


@pytest.mark.parametrize("id", ["mediana_adaptativa", "mascara_agucamento", "realce_laplaciano"])
def test_imagem_constante_nao_muda(id):
    img = np.full((20, 20), 77, dtype=np.uint8)
    assert (executar(id, img).imagens["resultado"] == 77).all()


@pytest.mark.parametrize("id", ["mascara_agucamento", "realce_laplaciano", "gradiente_sobel"])
def test_janela_par_e_rejeitada(id):
    with pytest.raises(ValidationError, match="ímpar"):
        obter(id).Parametros(janela=4)


# ---------------------------------------------------------------- mediana adaptativa


def referencia_adaptativa(img: np.ndarray, smax: int) -> np.ndarray:
    """Algoritmo do livro, pixel a pixel, com laços. Só vale onde a janela cabe na imagem."""
    h, w = img.shape
    saida = img.copy()
    m = smax // 2
    for i in range(m, h - m):
        for j in range(m, w - m):
            z = int(img[i, j])
            n = 3
            while True:
                r = n // 2
                viz = img[i - r : i + r + 1, j - r : j + r + 1]
                zmin, zmax, zmed = int(viz.min()), int(viz.max()), int(np.median(viz))
                if zmin < zmed < zmax:  # nível A passou
                    saida[i, j] = z if zmin < z < zmax else zmed  # nível B
                    break
                n += 2
                if n > smax:
                    saida[i, j] = zmed
                    break
    return saida


@pytest.mark.parametrize("smax", [3, 5, 7, 11])
def test_adaptativa_bate_com_o_algoritmo_do_livro(smax):
    rng = np.random.default_rng(smax)
    img = rng.integers(60, 200, (28, 30), dtype=np.uint8)
    ruido = rng.random(img.shape)
    img[ruido < 0.25] = 0  # pimenta densa: força janelas maiores
    img[ruido > 0.8] = 255  # sal
    saida = executar("mediana_adaptativa", img, janela_maxima=smax).imagens["resultado"]
    esperado = referencia_adaptativa(img, smax)
    assert np.array_equal(interior(saida, smax), interior(esperado, smax))


def test_adaptativa_preserva_pixel_que_nao_e_impulso(aleatoria):
    saida = executar("mediana_adaptativa", aleatoria, janela_maxima=3).imagens["resultado"]
    # num 3 × 3 aleatório, quase todo pixel está entre o mínimo e o máximo: fica como era
    igual = (interior(saida, 3) == interior(aleatoria, 3)).mean()
    assert igual > 0.5


def test_adaptativa_limpa_ruido_denso_melhor_que_a_mediana_3():
    rng = np.random.default_rng(2)
    limpa = np.full((64, 64), 120, dtype=np.uint8)
    limpa[16:48, 16:48] = 180
    suja = limpa.copy()
    r = rng.random(limpa.shape)
    suja[r < 0.25] = 0
    suja[r > 0.75] = 255  # 50 % de impulsos
    mediana_3 = executar("filtro_mediana", suja, janela=3).imagens["resultado"]
    adaptativa = executar("mediana_adaptativa", suja, janela_maxima=11).imagens["resultado"]
    erro = lambda a: np.abs(a.astype(int) - limpa.astype(int)).mean()  # noqa: E731
    assert erro(adaptativa) < erro(mediana_3) / 2


def test_adaptativa_preserva_borda_reta(degrau):
    saida = executar("mediana_adaptativa", degrau, janela_maxima=7).imagens["resultado"]
    assert np.array_equal(interior(saida, 7), interior(degrau, 7))


def test_adaptativa_trata_linha_de_1_px_como_impulso():
    # limite conhecido do algoritmo: z_med = z_min nesta janela, então a linha fina é "ruído"
    img = np.full((21, 21), 50, dtype=np.uint8)
    img[10, :] = 200
    saida = executar("mediana_adaptativa", img, janela_maxima=5).imagens["resultado"]
    assert (saida[10, 3:-3] == 50).all()


def test_adaptativa_por_canal_em_rgb(imagens):
    img = imagens["rgb_aleatoria"]
    saida = executar("mediana_adaptativa", img, janela_maxima=5).imagens["resultado"]
    for c in range(3):
        unico = executar("mediana_adaptativa", img[..., c].copy(), janela_maxima=5)
        assert np.array_equal(saida[..., c], unico.imagens["resultado"])


# ---------------------------------------------------------------- máscara de aguçamento


def gaussiana_manual(n: int) -> np.ndarray:
    s = sigma_da_janela(n)
    r = np.arange(n) - n // 2
    g = np.exp(-(r[:, None] ** 2 + r[None, :] ** 2) / (2 * s**2))
    return g / g.sum()


@pytest.mark.parametrize("n", [3, 5, 9])
@pytest.mark.parametrize("k", [0.5, 1.0, 3.0])
def test_agucamento_bate_com_a_definicao_no_interior(n, k, aleatoria):
    f = aleatoria.astype(np.float64)
    suave = (janelas(aleatoria, n) * gaussiana_manual(n)).sum(axis=(-2, -1))
    esperado = np.clip(np.rint(interior(f, n) + k * (interior(f, n) - suave)), 0, 255)
    saida = executar("mascara_agucamento", aleatoria, ganho=k, janela=n).imagens["resultado"]
    assert np.abs(interior(saida, n).astype(float) - esperado).max() <= 1


def test_agucamento_ganho_zero_nao_muda_nada(aleatoria):
    saida = executar("mascara_agucamento", aleatoria, ganho=0).imagens["resultado"]
    assert np.array_equal(saida, aleatoria)


def test_agucamento_cria_sobressinal_na_borda_e_ganho_maior_realca_mais(degrau):
    k1 = executar("mascara_agucamento", degrau, ganho=1, janela=5).imagens["resultado"]
    k3 = executar("mascara_agucamento", degrau, ganho=3, janela=5).imagens["resultado"]
    assert k1[12, 15] < 40 and k1[12, 16] > 200  # ultrapassa os dois patamares
    assert k3[12, 15] <= k1[12, 15] and k3[12, 16] >= k1[12, 16]
    assert (k1[12, :10] == 40).all() and (k1[12, 22:] == 200).all()  # longe da borda, igual


def test_agucamento_expoe_a_mascara(degrau):
    aux = executar("mascara_agucamento", degrau, janela=5).auxiliares["mascara"]
    assert aux[12, 0] == 128 and aux[12, 31] == 128  # sem detalhe: cinza médio
    assert aux[12, 15] < 128 < aux[12, 16]  # lado escuro negativo, lado claro positivo


# ---------------------------------------------------------------- Laplaciano


def test_nucleo_do_laplaciano_e_o_classico_em_3_e_soma_zero():
    esperado = np.array([[1, 1, 1], [1, -8, 1], [1, 1, 1]], dtype=np.float32)
    assert np.allclose(nucleo(3), esperado)
    for n in (3, 5, 9, 31):
        assert abs(nucleo(n).sum()) < 1e-3
        assert np.isclose(nucleo(n)[n // 2, n // 2], -8)  # centro sempre −8: mesma intensidade


@pytest.mark.parametrize("n", [3, 5, 7])
def test_laplaciano_bate_com_a_definicao_no_interior(n, aleatoria):
    lap = (janelas(aleatoria, n) * nucleo(n)).sum(axis=(-2, -1))
    r = executar("realce_laplaciano", aleatoria, ganho=0.5, janela=n)
    esperado = np.clip(np.rint(interior(aleatoria.astype(np.float64), n) - 0.5 * lap), 0, 255)
    assert np.abs(interior(r.imagens["resultado"], n).astype(float) - esperado).max() <= 1


def test_laplaciano_ajustado_ocupa_0_a_255_e_zero_fica_no_meio(degrau):
    # o degrau tem Laplaciano −x de um lado e +x do outro e zero no resto: o zero cai no meio
    aj = executar("realce_laplaciano", degrau).auxiliares["laplaciano"]
    assert aj.min() == 0 and aj.max() == 255
    assert aj[12, 0] == 128 and aj[12, 31] == 128
    assert aj[12, 15] != aj[12, 16] and {aj[12, 15], aj[12, 16]} == {0, 255}


def test_laplaciano_realce_cria_sobressinal_e_ganho_zero_e_identidade(degrau, aleatoria):
    r = executar("realce_laplaciano", degrau).imagens["resultado"]
    assert r[12, 15] < 40 and r[12, 16] > 200
    assert np.array_equal(
        executar("realce_laplaciano", aleatoria, ganho=0).imagens["resultado"], aleatoria
    )


def test_laplaciano_de_imagem_constante_e_zero():
    img = np.full((10, 10), 90, dtype=np.uint8)
    aj = executar("realce_laplaciano", img).auxiliares["laplaciano"]
    assert (aj == 0).all()  # sem variação: não há escala para ajustar


def test_laplaciano_ponto_isolado():
    img = np.zeros((9, 9), dtype=np.uint8)
    img[4, 4] = 100
    r = executar("realce_laplaciano", img, ganho=0.1)
    # L no centro = −8·100; f − 0,1·L = 100 + 80 = 180; nos 8 vizinhos L = +100: 0 − 10 → 0
    assert r.imagens["resultado"][4, 4] == 180
    assert r.imagens["resultado"][4, 5] == 0


# ---------------------------------------------------------------- Sobel

KX = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], dtype=np.float64)


def test_sobel_3x3_bate_com_o_operador_do_livro(aleatoria):
    gx = (janelas(aleatoria, 3) * KX).sum(axis=(-2, -1))
    gy = (janelas(aleatoria, 3) * KX.T).sum(axis=(-2, -1))
    mag = np.hypot(gx, gy)
    saida = executar("gradiente_sobel", aleatoria, janela=3).imagens["resultado"]
    # a escala usa o máximo da imagem inteira (borda incluída), então compare a razão
    interno = interior(saida, 3).astype(float)
    assert np.corrcoef(interno.ravel(), mag.ravel())[0, 1] > 0.999
    assert saida.max() == 255


def test_sobel_borda_vertical_so_tem_gx_e_a_magnitude_e_maxima_na_borda(degrau):
    r = executar("gradiente_sobel", degrau)
    mag = r.imagens["resultado"]
    assert mag[12, 15] == mag[12, 16] == 255  # as duas colunas vizinhas da borda
    assert (mag[12, :14] == 0).all() and (mag[12, 18:] == 0).all()
    assert (r.auxiliares["gy"] == 128).all()  # nenhuma variação vertical
    assert (r.auxiliares["gx"][12, 15] > 128) and (r.auxiliares["gx"][12, 0] == 128)


def test_sobel_borda_horizontal_so_tem_gy(degrau):
    r = executar("gradiente_sobel", degrau.T.copy())
    assert (r.auxiliares["gx"] == 128).all() and (r.auxiliares["gy"][15, 12] != 128)
    assert np.array_equal(
        r.imagens["resultado"], executar("gradiente_sobel", degrau).imagens["resultado"].T
    )


def test_sobel_imagem_constante_e_zero():
    r = executar("gradiente_sobel", np.full((12, 12), 99, dtype=np.uint8))
    assert (r.imagens["resultado"] == 0).all()
    assert (r.auxiliares["gx"] == 128).all() and (r.auxiliares["gy"] == 128).all()


def test_sobel_janela_maior_espalha_a_borda(degrau):
    larga = (executar("gradiente_sobel", degrau, janela=7).imagens["resultado"][12] > 20).sum()
    estreita = (executar("gradiente_sobel", degrau, janela=3).imagens["resultado"][12] > 20).sum()
    assert larga > estreita


def test_sobel_em_rgb_usa_a_mesma_escala_nos_canais():
    img = np.zeros((10, 10, 3), dtype=np.uint8)
    img[:, 5:, 0] = 200  # borda só no canal R
    img[:, 5:, 1] = 100  # metade da força no G
    mag = executar("gradiente_sobel", img).imagens["resultado"]
    assert mag[..., 0].max() == 255 and 120 <= mag[..., 1].max() <= 135 and mag[..., 2].max() == 0
