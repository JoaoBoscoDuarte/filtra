"""Leitura de imagens (PNG, JPEG, WebP, BMP, TIFF) e escrita de PNG. Dentro do core toda imagem é uint8 (H×W cinza ou H×W×3 RGB)."""

from __future__ import annotations

import io

import numpy as np
from PIL import Image, ImageOps, UnidentifiedImageError

from core.base import TipoImagem, tipo_de

TAMANHO_MAXIMO_BYTES = 20 * 1024 * 1024


class ImagemInvalida(ValueError):
    pass


FORMATOS_ACEITOS = {"PNG", "JPEG", "WEBP", "BMP", "TIFF"}


def ler_imagem(dados: bytes) -> tuple[np.ndarray, TipoImagem]:
    if len(dados) > TAMANHO_MAXIMO_BYTES:
        raise ImagemInvalida("Arquivo maior que 20 MB.")
    try:
        with Image.open(io.BytesIO(dados)) as aberta:
            if aberta.format not in FORMATOS_ACEITOS:
                raise ImagemInvalida("Formato não suportado. Use PNG, JPEG, WebP, BMP ou TIFF.")
            aberta.load()
            im = ImageOps.exif_transpose(aberta)  # fotos de celular vêm com a orientação no EXIF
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
