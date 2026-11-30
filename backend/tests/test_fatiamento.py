import numpy as np
import pytest
from pydantic import ValidationError

from core.registro import obter


def rodar(img, **kw):
    p = obter("fatiamento_intensidade")
    return p.executar(img, p.Parametros(**kw)).imagens["resultado"]


@pytest.fixture
def rampa():
    return np.arange(256, dtype=np.uint8).reshape(1, 256)


def test_faixa_vira_255_e_fundo_preservado(rampa):
    saida = rodar(rampa, a=100, b=180, fundo="preservar")
    assert (saida[0, 100:181] == 255).all()  # extremos incluídos
    assert np.array_equal(saida[0, :100], rampa[0, :100])
    assert np.array_equal(saida[0, 181:], rampa[0, 181:])


def test_fundo_zerado(rampa):
    saida = rodar(rampa, a=100, b=180, fundo="zerar")
    assert (saida[0, 100:181] == 255).all()
    assert (saida[0, :100] == 0).all() and (saida[0, 181:] == 0).all()
    assert set(np.unique(saida)) == {0, 255}


def test_faixa_de_um_nivel_e_faixa_total(rampa):
    um = rodar(rampa, a=7, b=7, fundo="zerar")
    assert np.flatnonzero(um[0]).tolist() == [7]
    assert (rodar(rampa, a=0, b=255, fundo="preservar") == 255).all()


def test_rgb_por_canal():
    img = np.zeros((1, 3, 3), dtype=np.uint8)
    img[0, 0] = (50, 150, 250)
    saida = rodar(img, a=100, b=200, fundo="zerar")
    assert saida[0, 0].tolist() == [0, 255, 0]  # só o canal G está na faixa


def test_faixa_invertida_e_valor_fora_da_faixa_sao_rejeitados():
    p = obter("fatiamento_intensidade")
    with pytest.raises(ValidationError, match="não pode ser maior"):
        p.Parametros(a=200, b=100)
    with pytest.raises(ValidationError):
        p.Parametros(a=-1)
    with pytest.raises(ValidationError):
        p.Parametros(fundo="outro")


def test_esquema_expoe_o_seletor_de_fundo():
    props = obter("fatiamento_intensidade").Parametros.model_json_schema()["properties"]
    assert props["fundo"]["enum"] == ["preservar", "zerar"]


def test_formato_preservado(imagens):
    for nome in ["cinza", "rgb", "preta", "branca", "pixel"]:
        assert rodar(imagens[nome]).shape == imagens[nome].shape
