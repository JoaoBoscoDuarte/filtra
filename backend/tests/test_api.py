import base64
import io
import json

import numpy as np
import pytest
from fastapi.testclient import TestClient
from PIL import Image

from api.main import app

client = TestClient(app)


def arquivo(png: bytes, nome: str = "a.png"):
    return {"arquivo": (nome, png, "image/png")}


def decodificar(b64: str) -> np.ndarray:
    return np.asarray(Image.open(io.BytesIO(base64.b64decode(b64))))


def test_saude():
    assert client.get("/api/saude").json() == {"status": "ok"}


def test_lista_processos_com_schema():
    r = client.get("/api/processos")
    assert r.status_code == 200
    por_id = {p["id"]: p for p in r.json()}
    assert set(por_id) == {
        "rgb_componentes",
        "hsv_componentes",
        "limiarizacao",
        "transformacao_log",
        "transformacao_potencia",
        "media_gaussiana",
        "filtro_mediana",
        "filtro_minimo",
        "filtro_maximo",
        "ruido_gaussiano",
        "ruido_sal",
        "ruido_pimenta",
        "ruido_sal_pimenta",
        "equalizacao_histograma",
        "passa_baixa_gaussiano",
        "passa_alta_gaussiano",
        "passa_baixa_butterworth",
        "passa_alta_butterworth",
        "fatiamento_intensidade",
        "mediana_adaptativa",
        "mascara_agucamento",
        "realce_laplaciano",
        "gradiente_sobel",
    }
    grupos = list(dict.fromkeys(p["grupo"] for p in r.json()))
    assert grupos == [
        "Decomposição de cores",
        "Transformações de intensidade",
        "Filtros no espaço",
        "Filtros na frequência",
        "Ruídos",
    ]
    assert por_id["rgb_componentes"]["tipos"] == ["rgb"]
    assert por_id["limiarizacao"]["tipos"] == ["cinza", "rgb"]
    k = por_id["limiarizacao"]["parametros"]["properties"]["k"]
    assert (k["minimum"], k["maximum"], k["default"]) == (0, 255, 128)


@pytest.mark.parametrize(
    ("nome", "tipo", "forma"), [("cinza", "cinza", (32, 48)), ("rgb", "rgb", (32, 48, 3))]
)
def test_info_imagem(png, nome, tipo, forma):
    r = client.post("/api/imagem/info", files=arquivo(png(nome)))
    assert r.json() == {"tipo": tipo, "largura": forma[1], "altura": forma[0]}


def test_info_imagem_invalida():
    r = client.post("/api/imagem/info", files=arquivo(b"nao sou png"))
    assert r.status_code == 400


def test_executa_limiarizacao(png, imagens):
    r = client.post(
        "/api/processos/limiarizacao",
        files=arquivo(png("cinza")),
        data={"params": json.dumps({"k": 100})},
    )
    assert r.status_code == 200
    corpo = r.json()
    saida = decodificar(corpo["imagens"]["resultado"])
    assert np.array_equal(saida, np.where(imagens["cinza"] > 100, 255, 0))
    assert corpo["tempo_ms"] > 0


def test_executa_rgb_com_varias_imagens(png):
    r = client.post("/api/processos/rgb_componentes", files=arquivo(png("rgb")))
    assert list(r.json()["imagens"]) == ["R", "G", "B"]


def test_parametros_padrao_quando_omitidos(png):
    assert (
        client.post("/api/processos/transformacao_log", files=arquivo(png("rgb"))).status_code
        == 200
    )


def test_filtro_rgb_em_cinza_da_400(png):
    r = client.post("/api/processos/hsv_componentes", files=arquivo(png("cinza")))
    assert r.status_code == 400 and "cinza" in r.json()["detail"]


def test_parametro_invalido_da_422(png):
    r = client.post(
        "/api/processos/limiarizacao", files=arquivo(png("cinza")), data={"params": '{"k": 999}'}
    )
    assert r.status_code == 422


def test_json_quebrado_da_422(png):
    r = client.post(
        "/api/processos/limiarizacao", files=arquivo(png("cinza")), data={"params": "{k:"}
    )
    assert r.status_code == 422


def test_processo_inexistente_da_404(png):
    assert client.post("/api/processos/xyz", files=arquivo(png("cinza"))).status_code == 404


def test_imagem_invalida_no_processo():
    r = client.post("/api/processos/limiarizacao", files=arquivo(b"lixo"))
    assert r.status_code == 400


def test_saidas_declaradas_batem_com_as_imagens_devolvidas(imagens):
    from core.base import TipoImagem
    from core.registro import listar

    for p in listar():
        img = imagens["rgb"] if TipoImagem.RGB in p.tipos else imagens["cinza"]
        assert tuple(p.executar(img, p.Parametros()).imagens) == p.saidas, p.id
    por_id = {p["id"]: p for p in client.get("/api/processos").json()}
    assert por_id["rgb_componentes"]["saidas"] == ["R", "G", "B"]
    assert por_id["filtro_mediana"]["saidas"] == ["resultado"]


def test_laplaciano_devolve_o_laplaciano_ajustado_como_auxiliar(png):
    r = client.post("/api/processos/realce_laplaciano", files=arquivo(png("rgb")))
    corpo = r.json()
    assert list(corpo["imagens"]) == ["resultado"] and list(corpo["auxiliares"]) == ["laplaciano"]


def test_sobel_devolve_gx_e_gy_como_auxiliares(png):
    r = client.post("/api/processos/gradiente_sobel", files=arquivo(png("cinza")))
    assert list(r.json()["auxiliares"]) == ["gx", "gy"]


def test_fatiamento_com_faixa_invertida_da_422(png):
    r = client.post(
        "/api/processos/fatiamento_intensidade",
        files=arquivo(png("cinza")),
        data={"params": '{"a": 200, "b": 100}'},
    )
    assert r.status_code == 422
