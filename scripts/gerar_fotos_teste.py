"""Copia fotos clássicas de PDI do scikit-image para as imagens de teste da interface.

O scikit-image não é dependência do projeto; ele é usado só aqui, de forma temporária:

    cd backend && PYTHONPATH=. uv run --with scikit-image python ../scripts/gerar_fotos_teste.py

Só entram fotos com licença explícita na documentação do scikit-image (a lua e a página escaneada
ficaram de fora por não terem). Os créditos vão para frontend/public/testes/CREDITOS.txt.
"""

from pathlib import Path

import numpy as np
from skimage import data

from core.imagem import para_png

SAIDA = Path(__file__).resolve().parent.parent / "frontend" / "public" / "testes"
SAIDA.mkdir(parents=True, exist_ok=True)

FOTOS = {
    "classica_cameraman": (data.camera, "Cameraman. CC0, fotografia de Lav Varshney."),
    "classica_moedas": (
        data.coins,
        "Moedas gregas de Pompeia. Brooklyn Museum, sem restrições de direitos conhecidas.",
    ),
    "classica_texto": (
        data.text,
        "Texto em perspectiva. Wikipedia (File:Corner.png), domínio público.",
    ),
    "classica_astronauta": (
        data.astronaut,
        "Astronauta Eileen Collins. NASA Great Images, domínio público.",
    ),
    "classica_cafe": (data.coffee, "Xícara de café. CC0, fotografia de Rachel Michetti."),
    "classica_gato": (data.chelsea, "Gato Chelsea. CC0, fotografia de Stefan van der Walt."),
}

creditos = ["Fotos clássicas copiadas do scikit-image (skimage.data):", ""]
for nome, (carregar, credito) in FOTOS.items():
    img = np.ascontiguousarray(carregar(), dtype=np.uint8)
    (SAIDA / f"{nome}.png").write_bytes(para_png(img))
    creditos.append(f"{nome}.png: {credito}")
    print(f"{nome}.png {img.shape}")

(SAIDA / "CREDITOS.txt").write_text("\n".join(creditos) + "\n", encoding="utf-8")
