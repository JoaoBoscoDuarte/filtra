import numpy as np
import pytest
from pydantic import ValidationError

from core.registro import obter

RUIDOS = ["ruido_gaussiano", "ruido_sal", "ruido_pimenta", "ruido_sal_pimenta"]
CINZA_MEDIO = np.full((200, 200), 128, dtype=np.uint8)


def rodar(id, img, **kw):
    p = obter(id)
    return p.executar(img, p.Parametros(**kw)).imagens["resultado"]


@pytest.mark.parametrize("nome", ["cinza", "rgb", "preta", "branca", "pixel"])
@pytest.mark.parametrize("id", RUIDOS)
def test_formato_e_tipo_preservados(id, nome, imagens):
    saida = rodar(id, imagens[nome])
    assert saida.shape == imagens[nome].shape and saida.dtype == np.uint8


@pytest.mark.parametrize("id", RUIDOS)
def test_mesma_semente_mesmo_ruido_e_semente_diferente_outro(id):
    a, b, c = (rodar(id, CINZA_MEDIO, semente=s) for s in (5, 5, 6))
    assert np.array_equal(a, b) and not np.array_equal(a, c)


def test_gaussiano_tem_a_media_e_o_desvio_pedidos():
    # cinza médio com σ pequeno: quase nada é recortado em 0 ou 255
    diff = rodar("ruido_gaussiano", CINZA_MEDIO, desvio=15, media=10).astype(float) - 128
    assert abs(diff.mean() - 10) < 0.5 and abs(diff.std() - 15) < 0.5


def test_gaussiano_desvio_zero_e_media_zero_nao_muda(imagens):
    assert np.array_equal(rodar("ruido_gaussiano", imagens["rgb"], desvio=0), imagens["rgb"])


def test_gaussiano_canais_independentes_em_rgb():
    img = np.full((100, 100, 3), 128, dtype=np.uint8)
    saida = rodar("ruido_gaussiano", img, desvio=20).astype(float)
    assert abs(np.corrcoef(saida[..., 0].ravel(), saida[..., 1].ravel())[0, 1]) < 0.05


@pytest.mark.parametrize(("id", "valor"), [("ruido_sal", 255), ("ruido_pimenta", 0)])
def test_sal_e_pimenta_isolados(id, valor):
    saida = rodar(id, CINZA_MEDIO, densidade=0.1)
    mudou = saida != 128
    assert set(np.unique(saida[mudou])) == {valor}
    assert abs(mudou.mean() - 0.1) < 0.01


def test_sal_e_pimenta_respeita_densidade_e_proporcao():
    saida = rodar("ruido_sal_pimenta", CINZA_MEDIO, densidade=0.2, proporcao_sal=0.25)
    sal, pimenta = (saida == 255).mean(), (saida == 0).mean()
    assert abs(sal + pimenta - 0.2) < 0.01
    assert abs(sal / (sal + pimenta) - 0.25) < 0.03


def test_sal_e_pimenta_atinge_os_tres_canais_juntos():
    img = np.full((100, 100, 3), 128, dtype=np.uint8)
    saida = rodar("ruido_sal_pimenta", img, densidade=0.3)
    atingidos = (saida != 128).any(-1)
    assert ((saida == 255).all(-1) | (saida == 0).all(-1))[atingidos].all()


@pytest.mark.parametrize("id", ["ruido_sal", "ruido_pimenta", "ruido_sal_pimenta"])
def test_densidade_zero_nao_muda(id, imagens):
    assert np.array_equal(rodar(id, imagens["rgb"], densidade=0), imagens["rgb"])


def test_parametros_fora_da_faixa():
    with pytest.raises(ValidationError):
        obter("ruido_sal").Parametros(densidade=0.9)
    with pytest.raises(ValidationError):
        obter("ruido_sal_pimenta").Parametros(proporcao_sal=1.5)
    with pytest.raises(ValidationError):
        obter("ruido_gaussiano").Parametros(desvio=-1)
