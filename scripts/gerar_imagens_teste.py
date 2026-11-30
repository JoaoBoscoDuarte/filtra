"""Gera as imagens de teste da interface (Arquivo → Imagens de teste).

São imagens sintéticas com resultado esperado conhecido, para conferir se cada filtro faz o que a
teoria diz, mais variações da foto de exemplo (cinza, escura e lavada).
O que observar em cada uma está em frontend/lib/imagens-teste.ts.

Uso (na pasta backend/):  PYTHONPATH=. uv run python ../scripts/gerar_imagens_teste.py
"""

from pathlib import Path

import cv2
import numpy as np

import core.processos  # noqa: F401
from core.imagem import ler_imagem, para_png
from core.registro import obter

RAIZ = Path(__file__).resolve().parent
SAIDA = RAIZ.parent / "frontend" / "public" / "testes"
SAIDA.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(42)


def processar(id: str, img: np.ndarray, **params: float) -> np.ndarray:
    """Aplica um processo do próprio core (usado para gerar as versões com ruído)."""
    p = obter(id)
    return p.executar(img, p.Parametros(**params)).imagens["resultado"]


def salvar(nome: str, img: np.ndarray) -> None:
    assert img.dtype == np.uint8 and img.ndim in (2, 3)
    (SAIDA / f"{nome}.png").write_bytes(para_png(img))


# 1. Rampa: cada coluna x tem intensidade x (0 a 255), repetida em altura.
#    Limiarização com k deixa preto exatamente até a coluna k.
rampa = np.tile(np.arange(256, dtype=np.uint8), (64, 1))
salvar("rampa_cinza", cv2.resize(rampa, (512, 128), interpolation=cv2.INTER_NEAREST))

# 2. Degraus: 16 faixas de 0 a 255 de 17 em 17, fáceis de ler.
degraus = np.repeat(np.arange(16, dtype=np.uint8) * 17, 32)
salvar("degraus_cinza", np.tile(degraus, (96, 1)))

# 3. Barras de cor: branco, amarelo, ciano, verde, magenta, vermelho, azul e preto (cores puras).
cores = [
    (255, 255, 255),
    (255, 255, 0),
    (0, 255, 255),
    (0, 255, 0),
    (255, 0, 255),
    (255, 0, 0),
    (0, 0, 255),
    (0, 0, 0),
]
barras = np.zeros((160, 8 * 64, 3), dtype=np.uint8)
for i, c in enumerate(cores):
    barras[:, i * 64 : (i + 1) * 64] = c
salvar("barras_cor", barras)

# 4. Roda de cores: matiz varia com o ângulo, saturação com o raio, valor sempre máximo.
n = 384
y, x = np.mgrid[0:n, 0:n] - (n - 1) / 2
raio = np.hypot(x, y) / (n / 2)
angulo = (np.degrees(np.arctan2(-y, x)) % 360) / 2  # 0–179, escala do OpenCV
hsv = np.dstack([angulo, np.clip(raio, 0, 1) * 255, np.full_like(raio, 255)]).astype(np.uint8)
roda = cv2.cvtColor(hsv, cv2.COLOR_HSV2RGB)
roda[raio > 1] = 255  # fundo branco fora do círculo
salvar("roda_cores", roda)

# 5. Objeto e fundo: círculo claro (~180) sobre fundo escuro (~60), com ruído leve.
#    O histograma tem dois picos; qualquer k entre eles separa os dois.
obj = np.full((256, 256), 60, dtype=np.float64)
cv2.circle(obj, (128, 128), 70, 180, -1)
obj += rng.normal(0, 12, obj.shape)
salvar("objeto_fundo_cinza", np.clip(obj, 0, 255).astype(np.uint8))

# 6. Documento com iluminação desigual: texto escuro sobre papel que escurece da esquerda para a
#    direita. Mostra o limite da limiarização global: nenhum k único funciona na folha inteira.
doc = np.tile(np.linspace(240, 60, 480), (240, 1))
mascara = np.zeros(doc.shape, dtype=np.uint8)
for i, linha in enumerate(
    [
        "Processamento digital",
        "de imagens: um limiar",
        "global falha quando a",
        "luz nao e uniforme.",
    ]
):
    cv2.putText(
        mascara, linha, (16, 50 + i * 52), cv2.FONT_HERSHEY_SIMPLEX, 1.0, 255, 2, cv2.LINE_AA
    )
texto = mascara / 255
# a tinta recebe a mesma luz que o papel: o texto à esquerda (~95) fica mais claro que o papel à direita (~60)
doc = doc * (1 - 0.6 * texto) + rng.normal(0, 4, doc.shape)
salvar("documento_cinza", np.clip(doc, 0, 255).astype(np.uint8))

# 7. Pontos e quadrados: quadrados brancos de 1, 3, 5 e 9 px e uma linha de 1 px sobre preto.
#    Resultados exatos com janela 3: a mediana apaga o ponto e a linha; o mínimo também e encolhe
#    os quadrados 1 px por lado; o máximo aumenta tudo 1 px por lado.
pq = np.zeros((96, 192), dtype=np.uint8)
for x, lado in [(16, 1), (48, 3), (88, 5), (136, 9)]:
    y = 48 - lado // 2
    pq[y : y + lado, x : x + lado] = 255
pq[80, 8:184] = 255
salvar("pontos_quadrados_cinza", pq)

# 7b. Listras de três frequências (períodos de 32, 8 e 3 px, uma faixa cada), para os filtros
#     na frequência: o passa-baixa apaga as finas e mantém as largas; o passa-alta faz o contrário.
x = np.arange(384)
faixas = [128 + 100 * np.sin(2 * np.pi * x / periodo) for periodo in (32, 8, 3)]
salvar(
    "listras_frequencias_cinza", np.rint(np.repeat(np.array(faixas), 64, axis=0)).astype(np.uint8)
)

# 8–9. O objeto e fundo com ruído, para testar os filtros que limpam ruído.
liso = np.full((256, 256), 60, dtype=np.uint8)
cv2.circle(liso, (128, 128), 70, 180, -1)
salvar("objeto_sal_pimenta_cinza", processar("ruido_sal_pimenta", liso, densidade=0.1, semente=1))
salvar("objeto_ruido_gaussiano_cinza", processar("ruido_gaussiano", liso, desvio=25, semente=1))

# 9b. Quadrado: lado de 48 px com intensidade 200 sobre fundo 60, sem ruído. As quatro bordas retas e
#     os quatro cantos têm resposta exata para Sobel, Laplaciano e máscara de aguçamento.
quadrado = np.full((96, 96), 60, dtype=np.uint8)
quadrado[24:72, 24:72] = 200
salvar("quadrado_bordas_cinza", quadrado)

# 9c. O círculo com ruído sal e pimenta denso (40 % dos pixels): a mediana comum não dá conta.
salvar(
    "objeto_sal_pimenta_denso_cinza", processar("ruido_sal_pimenta", liso, densidade=0.4, semente=1)
)

# 10–14. Variações da foto de exemplo.
foto, _ = ler_imagem((RAIZ / "exemplo.png").read_bytes())
foto = cv2.resize(
    foto, (512, round(foto.shape[0] * 512 / foto.shape[1])), interpolation=cv2.INTER_AREA
)
salvar("foto_cinza", cv2.cvtColor(foto, cv2.COLOR_RGB2GRAY))
# escura: tons comprimidos em 0–64 (log e gama < 1 devem recuperar os detalhes)
salvar("foto_escura", (foto.astype(np.float64) * 0.25).astype(np.uint8))
# lavada: tons comprimidos em 160–255 (gama > 1 devolve o contraste)
salvar("foto_lavada", (160 + foto.astype(np.float64) * (95 / 255)).astype(np.uint8))
# cinza com tons comprimidos em 90–170: para a equalização, que só aceita cinza
salvar(
    "foto_cinza_baixo_contraste",
    (90 + cv2.cvtColor(foto, cv2.COLOR_RGB2GRAY).astype(np.float64) * (80 / 255)).astype(np.uint8),
)
salvar("foto_sal_pimenta", processar("ruido_sal_pimenta", foto, densidade=0.08, semente=2))
salvar("foto_ruido_gaussiano", processar("ruido_gaussiano", foto, desvio=25, semente=2))

print(*sorted(f.name for f in SAIDA.iterdir()), sep="\n")
