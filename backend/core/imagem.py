"""Leitura e escrita de PNG. Dentro do core toda imagem é uint8 (H×W cinza ou H×W×3 RGB)."""

from __future__ import annotations

import io

import numpy as np
from PIL import Image, UnidentifiedImageError

from core.base import TipoImagem, tipo_de

TAMANHO_MAXIMO_BYTES = 20 * 1024 * 1024


class ImagemInvalida(ValueError):
    pass


def ler_png(dados: bytes) -> tuple[np.ndarray, TipoImagem]:
    if len(dados) > TAMANHO_MAXIMO_BYTES:
        raise ImagemInvalida("Arquivo maior que 20 MB.")
    try:
        with Image.open(io.BytesIO(dados)) as im:
            if im.format != "PNG":
                raise ImagemInvalida("Só arquivos .png são aceitos.")
            im.load()
            if im.mode == "L":
                img = np.asarray(im, dtype=np.uint8)
            elif im.mode in ("I;16", "I;16B", "I", "F"):
                # 16 bits (ou mais) -> 8 bits
                bruto = np.asarray(im, dtype=np.float64)
                maximo = 65535.0 if im.mode.startswith("I") else max(bruto.max(), 1.0)
                img = np.clip(bruto / maximo * 255, 0, 255).astype(np.uint8)
            elif im.mode in ("LA", "PA"):
                img = np.asarray(im.convert("L"), dtype=np.uint8)
            else:
                img = np.asarray(im.convert("RGB"), dtype=np.uint8)
    except (UnidentifiedImageError, OSError) as e:
        raise ImagemInvalida("Não foi possível ler a imagem.") from e
    return np.ascontiguousarray(img), tipo_de(img)


def para_png(img: np.ndarray) -> bytes:
    buf = io.BytesIO()
    Image.fromarray(img).save(buf, format="PNG")
    return buf.getvalue()
