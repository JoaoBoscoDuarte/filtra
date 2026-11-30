import numpy as np
import pytest

from core.processos.frequencia import distancias, h_butterworth_pb, h_gaussiano_pb
from core.registro import obter

FILTROS = [
    "passa_baixa_gaussiano",
    "passa_alta_gaussiano",
    "passa_baixa_butterworth",
    "passa_alta_butterworth",
]


def rodar(id, img, **kw):
    p = obter(id)
    return p.executar(img, p.Parametros(**kw))


def listras(periodo: int, h: int = 64, w: int = 128) -> np.ndarray:
    x = np.arange(w)
    linha = 128 + 100 * np.sin(2 * np.pi * x / periodo)
    return np.tile(np.rint(linha), (h, 1)).astype(np.uint8)


@pytest.mark.parametrize("nome", ["cinza", "rgb", "preta", "branca", "pixel"])
@pytest.mark.parametrize("id", FILTROS)
def test_formato_tipo_e_auxiliares(id, nome, imagens):
    img = imagens[nome]
    r = rodar(id, img)
    assert r.imagens["resultado"].shape == img.shape and r.imagens["resultado"].dtype == np.uint8
    assert set(r.auxiliares) == {"espectro", "filtro", "espectro_filtrado"}
    # espectro preenchido: pelo menos 2M × 2N (as imagens de teste são pequenas, então sem redução)
    for a in r.auxiliares.values():
        assert (
            a.dtype == np.uint8
            and a.shape[0] >= 2 * img.shape[0]
            and a.shape[1] >= 2 * img.shape[1]
        )


def test_auxiliares_grandes_sao_reduzidas_para_exibir():
    r = rodar("passa_baixa_gaussiano", np.zeros((700, 900), np.uint8))
    assert all(max(a.shape) <= 2 * 512 + 64 for a in r.auxiliares.values())


def test_versao_otimizada_bate_com_o_roteiro_do_livro():
    """A versão otimizada (DFT do OpenCV, float32) dá o mesmo que o roteiro do livro com fft2 em float64."""
    import cv2

    from core.processos.frequencia import distancias

    img = np.random.default_rng(4).integers(0, 256, (37, 53), dtype=np.uint8)
    m, n = img.shape
    p, q = cv2.getOptimalDFTSize(2 * m), cv2.getOptimalDFTSize(2 * n)
    pad = cv2.copyMakeBorder(img.astype(np.float64), 0, p - m, 0, q - n, cv2.BORDER_REFLECT)
    f = np.fft.fftshift(np.fft.fft2(pad))
    g = np.real(np.fft.ifft2(np.fft.ifftshift(f * h_butterworth_pb(distancias(p, q), 9, 3))))[
        :m, :n
    ]
    esperado = np.clip(np.rint(g), 0, 255)
    saida = rodar("passa_baixa_butterworth", img, corte=9, ordem=3).imagens["resultado"]
    assert np.abs(saida.astype(int) - esperado).max() <= 1  # float32 x float64: no máximo 1 nível


def test_valor_no_corte():
    d0 = 30.0
    assert h_gaussiano_pb(np.array(d0), d0) == pytest.approx(np.exp(-0.5))
    assert h_butterworth_pb(np.array(d0), d0, 3) == pytest.approx(0.5)


def test_passa_baixa_mais_passa_alta_e_um():
    d = distancias(64, 80).astype(
        np.float64
    )  # a referência com D₀/D precisa de float64 perto de D = 0
    assert np.allclose(h_gaussiano_pb(d, 12) + (1 - h_gaussiano_pb(d, 12)), 1)
    hpa = 1 / (1 + (12 / np.where(d > 0, d, 1e-12)) ** 4)  # forma do livro, D₀/D
    assert np.allclose(1 - h_butterworth_pb(d, 12, 2), hpa)


def test_filtro_centralizado():
    # 10 × 12 -> espectro 20 × 24 com centro em (10, 12); corte pequeno para o canto ficar longe
    img = np.zeros((10, 12), np.uint8)
    r = rodar("passa_baixa_gaussiano", img, corte=3).auxiliares["filtro"]
    assert r[10, 12] == 255 and r[0, 0] == 0  # 1 no centro (D = 0), 0 no canto
    r = rodar("passa_alta_gaussiano", img, corte=3).auxiliares["filtro"]
    assert r[10, 12] == 0 and r[0, 0] == 255


@pytest.mark.parametrize("id", ["passa_baixa_gaussiano", "passa_baixa_butterworth"])
def test_passa_baixa_preserva_imagem_constante(id):
    img = np.full((30, 40), 90, np.uint8)
    assert np.abs(rodar(id, img).imagens["resultado"].astype(int) - 90).max() <= 1


@pytest.mark.parametrize("id", ["passa_alta_gaussiano", "passa_alta_butterworth"])
def test_passa_alta_zera_imagem_constante(id):
    img = np.full((30, 40), 90, np.uint8)
    assert rodar(id, img, reescalar=False).imagens["resultado"].max() <= 1


@pytest.mark.parametrize("id", ["passa_alta_gaussiano", "passa_alta_butterworth"])
def test_passa_alta_reescalado_usa_toda_a_faixa(id, imagens):
    sem = rodar(id, imagens["cinza"], reescalar=False).imagens["resultado"]
    com = rodar(id, imagens["cinza"]).imagens["resultado"]
    assert com.min() == 0 and com.max() == 255 and sem.max() < com.max()


def test_passa_baixa_remove_listras_finas_e_mantem_largas():
    # largura 128 -> P = 256: período 4 está em D = 64; período 64 em D = 4
    # mede no interior: perto da borda o espelhamento quebra a fase da senoide e sobra um resíduo
    finas = rodar("passa_baixa_gaussiano", listras(4), corte=20).imagens["resultado"][:, 16:-16]
    largas = rodar("passa_baixa_gaussiano", listras(64), corte=20).imagens["resultado"][:, 16:-16]
    assert finas.std() < 1 and largas.std() > 0.9 * listras(64)[:, 16:-16].std()


def test_passa_alta_remove_listras_largas_e_mantem_finas():
    # passa-alta remove a média 128, então só a metade positiva das listras sobrevive ao recorte
    finas = rodar("passa_alta_gaussiano", listras(4), corte=20, reescalar=False).imagens[
        "resultado"
    ]
    largas = rodar("passa_alta_gaussiano", listras(64), corte=20, reescalar=False).imagens[
        "resultado"
    ]
    assert finas.max() > 90 and largas.max() < 15


def test_ordem_maior_corta_mais_abrupto():
    d = np.array([10.0, 20.0, 40.0])  # D₀/2, D₀, 2·D₀
    h1, h4 = h_butterworth_pb(d, 20, 1), h_butterworth_pb(d, 20, 4)
    assert h4[0] > h1[0] and h4[1] == h1[1] == 0.5 and h4[2] < h1[2]


def test_rgb_filtra_cada_canal(imagens):
    img = imagens["rgb"]
    rgb = rodar("passa_baixa_butterworth", img).imagens["resultado"]
    for c in range(3):
        canal = rodar("passa_baixa_butterworth", img[..., c].copy()).imagens["resultado"]
        assert np.array_equal(rgb[..., c], canal)
