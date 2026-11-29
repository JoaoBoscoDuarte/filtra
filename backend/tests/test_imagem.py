import io

import numpy as np
import pytest
from PIL import Image

from core.base import TipoImagem
from core.imagem import ImagemInvalida, ler_png, para_png


def test_ida_e_volta_cinza_e_rgb(imagens):
    for nome, tipo in [("cinza", TipoImagem.CINZA), ("rgb", TipoImagem.RGB)]:
        img, t = ler_png(para_png(imagens[nome]))
        assert t is tipo
        assert np.array_equal(img, imagens[nome])


def _png(dados: np.ndarray) -> bytes:
    buf = io.BytesIO()
    Image.fromarray(dados).save(buf, format="PNG")
    return buf.getvalue()


def test_rgba_descarta_alfa():
    img, tipo = ler_png(_png(np.full((4, 4, 4), 100, dtype=np.uint8)))
    assert tipo is TipoImagem.RGB and img.shape == (4, 4, 3)


def test_16_bits_vira_8_bits():
    img, tipo = ler_png(_png(np.full((4, 4), 65535, dtype=np.uint16)))
    assert tipo is TipoImagem.CINZA and img.dtype == np.uint8 and img.max() == 255


def test_rejeita_nao_png():
    buf = io.BytesIO()
    Image.new("RGB", (4, 4)).save(buf, format="JPEG")
    with pytest.raises(ImagemInvalida):
        ler_png(buf.getvalue())
    with pytest.raises(ImagemInvalida):
        ler_png(b"lixo")
