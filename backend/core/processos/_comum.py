"""Parâmetros compartilhados entre processos (janela dos filtros no espaço, semente dos ruídos)."""

from typing import Annotated

import numpy as np
from pydantic import AfterValidator, Field


def _impar(n: int) -> int:
    if n % 2 == 0:
        raise ValueError("a janela precisa ter tamanho ímpar (3, 5, 7…) para ter um pixel central")
    return n


Janela = Annotated[
    int,
    Field(
        ge=3,
        le=31,
        title="Janela",
        description="Lado da vizinhança n × n em volta de cada pixel (ímpar).",
        json_schema_extra={"step": 2},
    ),
    AfterValidator(_impar),
]

JanelaMaxima = Annotated[
    int,
    Field(
        ge=3,
        le=31,
        title="Janela máxima (Smax)",
        description="Maior vizinhança n × n que o filtro pode usar (ímpar). Começa em 3 × 3 e cresce até aqui.",
        json_schema_extra={"step": 2},
    ),
    AfterValidator(_impar),
]

Semente = Annotated[
    int,
    Field(
        ge=0,
        le=9999,
        title="Semente",
        description="A mesma semente gera sempre o mesmo ruído. Mude para sortear outro.",
    ),
]


def gerador(semente: int) -> np.random.Generator:
    return np.random.default_rng(semente)


def para_uint8(img: np.ndarray) -> np.ndarray:
    return np.clip(np.rint(img), 0, 255).astype(np.uint8)
