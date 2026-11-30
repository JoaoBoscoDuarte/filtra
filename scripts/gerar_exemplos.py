"""Gera as imagens de exemplo (a original é aberta em Arquivo → Abrir imagem de exemplo) usando o próprio core do filtra.

Uso (na pasta backend/):  PYTHONPATH=. uv run python ../scripts/gerar_exemplos.py
A imagem de entrada é scripts/exemplo.png, reduzida para 512 px de largura (mantém a proporção).
"""

from pathlib import Path

import cv2
import numpy as np

import core.processos  # noqa: F401
from core.imagem import ler_imagem, para_png
from core.registro import obter

SAIDA = Path(__file__).resolve().parent.parent / "frontend" / "public" / "exemplos"
SAIDA.mkdir(parents=True, exist_ok=True)

fonte, _ = ler_imagem((Path(__file__).parent / "exemplo.png").read_bytes())
altura = round(fonte.shape[0] * 512 / fonte.shape[1])
original = cv2.resize(fonte, (512, altura), interpolation=cv2.INTER_AREA)
(SAIDA / "original.png").write_bytes(para_png(original))


# Entradas ruidosas, para os filtros que existem justamente para limpar ruído.
# Ficam salvas como entrada_<nome>.png: o guia compara o resultado com elas, não com a foto limpa.
def ruidosa(id: str, **params: float) -> "cv2.typing.MatLike":
    p = obter(id)
    return p.executar(original, p.Parametros(**params)).imagens["resultado"]


entradas = {
    "original": original,
    "sal_pimenta": ruidosa("ruido_sal_pimenta", densidade=0.08),
    "sal": ruidosa("ruido_sal", densidade=0.08),
    "pimenta": ruidosa("ruido_pimenta", densidade=0.08),
    "gaussiano": ruidosa("ruido_gaussiano", desvio=25),
    "sal_pimenta_denso": ruidosa("ruido_sal_pimenta", densidade=0.3),
    "cinza": cv2.cvtColor(original, cv2.COLOR_RGB2GRAY),
    # cinza com tons comprimidos em 90–170: a equalização só aceita cinza e brilha com pouco contraste
    "cinza_baixo_contraste": (
        90 + cv2.cvtColor(original, cv2.COLOR_RGB2GRAY).astype(np.float64) * (80 / 255)
    ).astype(np.uint8),
}
for nome, img in entradas.items():
    if nome != "original":
        (SAIDA / f"entrada_{nome}.png").write_bytes(para_png(img))

# id do processo -> (parâmetros, entrada)
casos: dict[str, tuple[dict[str, float], str]] = {
    "rgb_componentes": ({}, "original"),
    "hsv_componentes": ({}, "original"),
    "limiarizacao": ({"k": 110}, "original"),
    "transformacao_log": ({}, "original"),
    "transformacao_potencia": ({"gama": 0.5}, "original"),
    "media_gaussiana": ({"sigma": 1.5, "janela": 7}, "gaussiano"),
    "filtro_mediana": ({"janela": 3}, "sal_pimenta"),
    "filtro_minimo": ({"janela": 3}, "sal"),
    "filtro_maximo": ({"janela": 3}, "pimenta"),
    "ruido_gaussiano": ({"desvio": 25}, "original"),
    "ruido_sal": ({"densidade": 0.08}, "original"),
    "ruido_pimenta": ({"densidade": 0.08}, "original"),
    "ruido_sal_pimenta": ({"densidade": 0.08}, "original"),
    "equalizacao_histograma": ({}, "cinza_baixo_contraste"),
    "fatiamento_intensidade": ({"a": 90, "b": 170}, "cinza"),
    "mediana_adaptativa": ({"janela_maxima": 7}, "sal_pimenta_denso"),
    "mascara_agucamento": ({"ganho": 1.5, "janela": 5}, "original"),
    "realce_laplaciano": ({"ganho": 1, "janela": 3}, "original"),
    "gradiente_sobel": ({"janela": 3}, "original"),
    "passa_baixa_gaussiano": ({"corte": 25}, "original"),
    "passa_alta_gaussiano": ({"corte": 25}, "original"),
    "passa_baixa_butterworth": ({"corte": 25, "ordem": 2}, "original"),
    "passa_alta_butterworth": ({"corte": 25, "ordem": 2}, "original"),
}
for id, (params, entrada) in casos.items():
    p = obter(id)
    for nome, img in p.executar(entradas[entrada], p.Parametros(**params)).imagens.items():
        (SAIDA / f"{id}_{nome}.png").write_bytes(para_png(img))
print(*sorted(f.name for f in SAIDA.iterdir()), sep="\n")
