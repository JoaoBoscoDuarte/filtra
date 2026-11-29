import numpy as np
import pytest

import core.processos  # noqa: F401  (registra os processos)
from core.imagem import para_png


def _gradiente(h: int, w: int) -> np.ndarray:
    y, x = np.mgrid[0:h, 0:w]
    return ((x * 255 // max(w - 1, 1) + y * 255 // max(h - 1, 1)) // 2).astype(np.uint8)


@pytest.fixture(scope="session")
def imagens() -> dict[str, np.ndarray]:
    rng = np.random.default_rng(0)
    g = _gradiente(32, 48)
    return {
        "cinza": g,
        "rgb": np.dstack([g, g[::-1], g[:, ::-1]]),
        "rgb_aleatoria": rng.integers(0, 256, (24, 24, 3), dtype=np.uint8),
        "preta": np.zeros((16, 16), dtype=np.uint8),
        "branca": np.full((16, 16, 3), 255, dtype=np.uint8),
        "pixel": np.array([[7]], dtype=np.uint8),
    }


@pytest.fixture(scope="session")
def png(imagens: dict[str, np.ndarray]):
    return lambda nome: para_png(imagens[nome])
