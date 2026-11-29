import numpy as np
import pytest

from core.registro import obter


def rodar(id, img, **kw):
    p = obter(id)
    r = p.executar(img, p.Parametros(**kw))
    return r.imagens["resultado"]


@pytest.mark.parametrize("nome", ["cinza", "rgb", "preta", "branca", "pixel"])
@pytest.mark.parametrize("id", ["limiarizacao", "transformacao_log", "transformacao_potencia"])
def test_formato_e_tipo_preservados(id, nome, imagens):
    saida = rodar(id, imagens[nome])
    assert saida.shape == imagens[nome].shape and saida.dtype == np.uint8


def test_limiarizacao_so_0_e_255_e_limiar_exato(imagens):
    img = np.array([[0, 127, 128, 129, 255]], dtype=np.uint8)
    saida = rodar("limiarizacao", img, k=128)
    assert saida.tolist() == [[0, 0, 0, 255, 255]]  # estritamente acima de k
    assert set(np.unique(rodar("limiarizacao", imagens["rgb"], k=100))) <= {0, 255}


def test_limiarizacao_extremos(imagens):
    assert (rodar("limiarizacao", imagens["branca"], k=254) == 255).all()
    assert (rodar("limiarizacao", imagens["branca"], k=255) == 0).all()


def test_log_mapeia_255_em_255_e_0_em_0_e_e_monotonica():
    img = np.arange(256, dtype=np.uint8).reshape(1, 256)
    saida = rodar("transformacao_log", img)
    assert saida[0, 0] == 0 and saida[0, 255] == 255
    assert (np.diff(saida.astype(int)) >= 0).all()
    assert saida[0, 64] > 64  # expande tons escuros


def test_log_ganho_maior_clareia(imagens):
    a = rodar("transformacao_log", imagens["cinza"], c=20)
    b = rodar("transformacao_log", imagens["cinza"], c=40)
    assert (b >= a).all() and b.mean() > a.mean()


def test_potencia_identidade_e_sentido_do_gama(imagens):
    img = imagens["cinza"]
    assert np.array_equal(rodar("transformacao_potencia", img), img)
    assert rodar("transformacao_potencia", img, gama=0.5).mean() > img.mean()
    assert rodar("transformacao_potencia", img, gama=2.0).mean() < img.mean()


def test_potencia_recorta_em_255(imagens):
    saida = rodar("transformacao_potencia", imagens["cinza"], c=5.0)
    assert saida.max() == 255 and saida.dtype == np.uint8


def test_parametros_fora_da_faixa_sao_rejeitados():
    from pydantic import ValidationError

    with pytest.raises(ValidationError):
        obter("limiarizacao").Parametros(k=300)
    with pytest.raises(ValidationError):
        obter("transformacao_potencia").Parametros(gama=0)
