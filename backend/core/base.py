"""Contrato dos processos: tipos de imagem, resultado e classe abstrata."""

from __future__ import annotations

import time
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from enum import Enum
from typing import Any, ClassVar

import numpy as np
from pydantic import BaseModel


class TipoImagem(Enum):
    CINZA = "cinza"
    RGB = "rgb"


class TipoImagemInvalido(ValueError):
    """O processo não se aplica ao tipo da imagem enviada."""


@dataclass
class Resultado:
    imagens: dict[str, np.ndarray]
    # dados para a interface desenhar (ex.: histogramas como listas de 256 contagens)
    extras: dict[str, Any] = field(default_factory=dict)
    # imagens de apoio (ex.: espectro, filtro H): só para exibir, nunca viram entrada de outro passo
    auxiliares: dict[str, np.ndarray] = field(default_factory=dict)
    tempo_ms: float = 0.0


def tipo_de(img: np.ndarray) -> TipoImagem:
    return TipoImagem.CINZA if img.ndim == 2 else TipoImagem.RGB


class Processo(ABC):
    id: ClassVar[str]
    nome: ClassVar[str]
    grupo: ClassVar[str]
    descricao: ClassVar[str]
    tipos: ClassVar[set[TipoImagem]]
    Parametros: ClassVar[type[BaseModel]]
    ordem: ClassVar[int] = 0  # posição dentro do grupo na interface (empate: ordem de registro)
    # nomes das imagens que o processo devolve; com mais de uma, ele só pode fechar uma sequência
    saidas: ClassVar[tuple[str, ...]] = ("resultado",)

    def executar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        tipo = tipo_de(img)
        if tipo not in self.tipos:
            raise TipoImagemInvalido(f"{self.nome} não se aplica a imagens {tipo.value}.")
        inicio = time.perf_counter()
        resultado = self.aplicar(img, params)
        resultado.tempo_ms = (time.perf_counter() - inicio) * 1000
        return resultado

    @abstractmethod
    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado: ...
