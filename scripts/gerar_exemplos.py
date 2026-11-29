"""Gera as imagens de exemplo da home usando o próprio core do filtra.

Uso (na pasta backend/):  PYTHONPATH=. uv run --with scikit-image python ../scripts/gerar_exemplos.py
A imagem de entrada é a "astronaut" do scikit-image (domínio público, NASA).
"""

from pathlib import Path

import cv2
from skimage import data

import core.processos  # noqa: F401
from core.imagem import para_png
from core.registro import obter

SAIDA = Path(__file__).resolve().parent.parent / "frontend" / "public" / "exemplos"
SAIDA.mkdir(parents=True, exist_ok=True)

original = cv2.resize(data.astronaut(), (384, 384), interpolation=cv2.INTER_AREA)
(SAIDA / "original.png").write_bytes(para_png(original))

casos = {
    "rgb_componentes": {},
    "hsv_componentes": {},
    "limiarizacao": {"k": 110},
    "transformacao_log": {},
    "transformacao_potencia": {"gama": 0.5},
}
for id, params in casos.items():
    p = obter(id)
    for nome, img in p.executar(original, p.Parametros(**params)).imagens.items():
        (SAIDA / f"{id}_{nome}.png").write_bytes(para_png(img))
print(*sorted(f.name for f in SAIDA.iterdir()), sep="\n")
