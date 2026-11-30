import io

import numpy as np
import pytest
from PIL import Image

from core.base import TipoImagem
from core.imagem import ImagemInvalida, ler_imagem, para_png


def test_ida_e_volta_cinza_e_rgb(imagens):
    for nome, tipo in [("cinza", TipoImagem.CINZA), ("rgb", TipoImagem.RGB)]:
        img, t = ler_imagem(para_png(imagens[nome]))
        assert t is tipo
        assert np.array_equal(img, imagens[nome])


def _png(dados: np.ndarray) -> bytes:
    buf = io.BytesIO()
    Image.fromarray(dados).save(buf, format="PNG")
    return buf.getvalue()


def test_rgba_descarta_alfa():
    img, tipo = ler_imagem(_png(np.full((4, 4, 4), 100, dtype=np.uint8)))
    assert tipo is TipoImagem.RGB and img.shape == (4, 4, 3)


def test_16_bits_vira_8_bits():
    img, tipo = ler_imagem(_png(np.full((4, 4), 65535, dtype=np.uint16)))
    assert tipo is TipoImagem.CINZA and img.dtype == np.uint8 and img.max() == 255


@pytest.mark.parametrize("formato", ["JPEG", "WEBP", "BMP", "TIFF"])
def test_aceita_outros_formatos(formato):
    buf = io.BytesIO()
    Image.new("RGB", (8, 6), (200, 30, 30)).save(buf, format=formato)
    img, tipo = ler_imagem(buf.getvalue())
    assert tipo is TipoImagem.RGB and img.shape == (6, 8, 3) and img.dtype == np.uint8


def test_jpeg_cinza_vira_cinza():
    buf = io.BytesIO()
    Image.new("L", (8, 6), 90).save(buf, format="JPEG")
    img, tipo = ler_imagem(buf.getvalue())
    assert tipo is TipoImagem.CINZA and img.shape == (6, 8)


def test_respeita_orientacao_exif():
    orig = Image.new("RGB", (8, 4), (255, 0, 0))
    exif = orig.getexif()
    exif[0x0112] = 6  # gira 90° ao exibir
    buf = io.BytesIO()
    orig.save(buf, format="JPEG", exif=exif)
    img, _ = ler_imagem(buf.getvalue())
    assert img.shape[:2] == (8, 4)


def test_rejeita_formato_nao_suportado_e_lixo():
    buf = io.BytesIO()
    Image.new("RGB", (4, 4)).save(buf, format="GIF")
    with pytest.raises(ImagemInvalida):
        ler_imagem(buf.getvalue())
    with pytest.raises(ImagemInvalida):
        ler_imagem(b"lixo")
