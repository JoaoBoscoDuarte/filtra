"""Registro central: id -> processo. A API e a interface só consomem isto."""

from __future__ import annotations

from core.base import Processo

_processos: dict[str, Processo] = {}


def registrar[T: type[Processo]](cls: T) -> T:
    if cls.id in _processos:
        raise ValueError(f"Processo duplicado: {cls.id}")
    _processos[cls.id] = cls()
    return cls


def listar() -> list[Processo]:
    return list(_processos.values())


def obter(id: str) -> Processo:
    try:
        return _processos[id]
    except KeyError:
        raise KeyError(f"Processo desconhecido: {id}") from None
