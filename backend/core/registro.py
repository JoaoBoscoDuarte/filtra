"""Registro central: id -> processo. A API e a interface só consomem isto."""

from __future__ import annotations

from core.base import Processo

_processos: dict[str, Processo] = {}


def registrar[T: type[Processo]](cls: T) -> T:
    if cls.id in _processos:
        raise ValueError(f"Processo duplicado: {cls.id}")
    _processos[cls.id] = cls()
    return cls


# ordem em que os grupos aparecem na interface (a mesma do enunciado); grupos fora da lista vão ao fim
ORDEM_GRUPOS = [
    "Decomposição de cores",
    "Transformações de intensidade",
    "Filtros no espaço",
    "Filtros na frequência",
    "Ruídos",
]


def _posicao(p: Processo) -> tuple[int, int]:
    grupo = ORDEM_GRUPOS.index(p.grupo) if p.grupo in ORDEM_GRUPOS else len(ORDEM_GRUPOS)
    return grupo, p.ordem


def listar() -> list[Processo]:
    # sorted é estável: dentro de um grupo vale a ordem de registro
    return sorted(_processos.values(), key=_posicao)


def obter(id: str) -> Processo:
    try:
        return _processos[id]
    except KeyError:
        raise KeyError(f"Processo desconhecido: {id}") from None
