"""Gera as imagens de exemplo (a original é aberta em Arquivo → Abrir imagem de exemplo) usando o próprio core do filtra.

Uso (na pasta backend/):  PYTHONPATH=. uv run python ../scripts/gerar_exemplos.py
A imagem de entrada é scripts/exemplo.png (recortada em quadrado e reduzida).
"""

from pathlib import Path

import cv2

import core.processos  # noqa: F401
from core.imagem import ler_png, para_png
from core.registro import obter

SAIDA = Path(__file__).resolve().parent.parent / "frontend" / "public" / "exemplos"
SAIDA.mkdir(parents=True, exist_ok=True)

fonte, _ = ler_png((Path(__file__).parent / "exemplo.png").read_bytes())
lado = min(fonte.shape[:2])
y, x = (fonte.shape[0] - lado) // 2, (fonte.shape[1] - lado) // 2
original = cv2.resize(fonte[y : y + lado, x : x + lado], (384, 384), interpolation=cv2.INTER_AREA)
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
