# Arquitetura

Como o código do filtra é organizado. A regra central: **cada processo é uma classe que declara seus metadados e parâmetros; um registro único reúne todas; a API e a interface só consomem esse registro.** Adicionar um processo novo não exige mexer na API nem criar tela nova.

## Camadas

| Camada | Pasta | Responsabilidade | Não pode |
|---|---|---|---|
| Core | `backend/core/` | Processos sobre `numpy.ndarray`, usando bibliotecas de PDI. | Importar FastAPI ou saber de HTTP. |
| API | `backend/api/` | Receber PNG e parâmetros, chamar o core, devolver o resultado. | Conter lógica de processamento. |
| Interface | `frontend/` | Carregar imagem, montar controles, exibir resultados. | Processar imagem. |

Core puro pode ser testado e usado num notebook sem subir servidor; isso também ajuda a estudar para as perguntas.

## Estrutura de pastas

```
backend/
  core/
    base.py              # Processo (classe abstrata), TipoImagem, Resultado
    registro.py          # dicionário id -> processo
    imagem.py            # ler/salvar PNG, detectar cinza ou RGB
    processos/           # uma classe por processo: metadados, parâmetros e chamada à biblioteca
      limiarizacao.py
      ...
  api/
    main.py              # app FastAPI
    rotas.py
  tests/
    imagens/             # PNGs de teste (cinza e RGB, pequenas)
    test_processos.py
frontend/
  app/                   # App Router: uma única página, o editor
  components/
    ui/                  # componentes do shadcn/ui
    editor/              # janela do editor: menus, biblioteca, canvas, inspetor, resultados, status
    inicio/              # tela de início com o guia de filtros
    guia/                # explicação de um filtro (usada no início e no editor)
  lib/
    api.ts               # chamadas à API
    workspace.tsx        # estado da imagem, filtros e resultados
    explicacoes.ts       # textos didáticos do guia, por id de processo
```

## Contrato de um processo: classe abstrata

```python
class TipoImagem(Enum):
    CINZA = "cinza"
    RGB = "rgb"

@dataclass
class Resultado:
    imagens: dict[str, np.ndarray]   # ex.: {"resultado": ..., "laplaciano": ...}
    extras: dict[str, Any]           # ex.: histogramas
    tempo_ms: float = 0.0

class Processo(ABC):
    id: ClassVar[str]
    nome: ClassVar[str]
    grupo: ClassVar[str]                  # "Filtros no espaço", "Ruídos"...
    tipos: ClassVar[set[TipoImagem]]      # quais imagens aceita
    Parametros: ClassVar[type[BaseModel]]

    def executar(self, img: np.ndarray, params: BaseModel) -> Resultado:
        # valida o tipo da imagem, mede o tempo e chama aplicar()
        ...

    @abstractmethod
    def aplicar(self, img: np.ndarray, params: BaseModel) -> Resultado: ...
```

Exemplo de processo concreto:

```python
class Parametros(BaseModel):
    k: int = Field(128, ge=0, le=255, description="Limiar")

@registrar
class Limiarizacao(Processo):
    id = "limiarizacao"
    nome = "Limiarização"
    grupo = "Transformações de intensidade"
    tipos = {TipoImagem.CINZA, TipoImagem.RGB}
    Parametros = Parametros

    def aplicar(self, img, params):
        _, saida = cv2.threshold(img, params.k, 255, cv2.THRESH_BINARY)
        return Resultado({"resultado": saida}, {})
```

**Por que classe abstrata (ABC) e não `Protocol`:** temos comportamento comum (validar tipo de imagem, medir tempo) que fica uma vez só em `executar`, e o ABC impede instanciar um processo que esqueceu `aplicar`. `Protocol` serve para classes que não controlamos, o que não é o caso.

**Bibliotecas:** OpenCV para operações de imagem (limiar, blur, Laplaciano, Sobel, equalização, mediana, erosão/dilatação), SciPy/scikit-image onde fizer mais sentido, e `numpy.fft` para os filtros na frequência. Sem função pronta (Butterworth, gaussiano na frequência, mediana adaptativa), o processo monta a máscara ou o laço por conta própria.

## Parâmetros com Pydantic

Cada processo tem um modelo Pydantic com tipo, padrão, limites e descrição. A API valida a entrada de graça, e `Parametros.model_json_schema()` gera o JSON que a interface usa para montar os controles (slider para números com `ge`/`le`, seletor para `Literal`, checkbox para `bool`). Um único lugar define cada parâmetro.

## Registro central

`@registrar` adiciona a classe a um dicionário `id -> processo`. A API expõe:

- `GET /api/processos`: lista com id, nome, grupo, descrição, tipos aceitos e schema dos parâmetros.
- `POST /api/imagem/info`: recebe o PNG e devolve tipo (cinza ou rgb) e dimensões; a interface usa para desabilitar processos.
- `POST /api/processos/{id}`: recebe o PNG e os parâmetros (JSON), devolve as imagens (PNG em base64), extras e `tempo_ms`.

A interface chama `/api/*` no próprio Next, que repassa para o FastAPI (`rewrites` em `next.config.ts`), sem CORS. O limite do proxy foi elevado para 25 MB (o do backend é 20 MB).

A interface pede a lista uma vez, agrupa por `grupo`, desabilita os processos cujo `tipos` não inclui o tipo da imagem carregada e gera o formulário a partir do schema. Assim, um processo novo aparece na tela sem mudar o front.

## Convenções

- **Nomes**: domínio em português (`limiarizacao`, `fatiamento_intensidade`), como no enunciado. Python em `snake_case`, classes em `PascalCase`; no front, componentes em `PascalCase.tsx`.
- **Tipagem**: type hints em todo o core, verificados com `mypy`; TypeScript em modo `strict` no front.
- **Imagens**: dentro do core sempre `np.ndarray` `uint8` (cinza `H×W`, RGB `H×W×3`). Conversões para `float` ficam dentro da função e voltam para `uint8` no final, com recorte em 0–255.
- **Formatação**: `ruff` no Python, `eslint` e `prettier` no front.

## Testes

`pytest` com um teste parametrizado pelo registro: para cada processo, roda nas imagens de `tests/imagens/` (cinza e RGB, incluindo toda preta e toda branca) e verifica formato, tipo (`uint8`) e propriedades esperadas (ex.: limiarização só gera 0 e 255; passa-baixa não aumenta a energia de alta frequência; mediana não sai da faixa da vizinhança). Ruídos, por serem aleatórios, são testados por estatística (média e desvio do ruído) com semente fixa.

## Métricas

O enunciado pede "extração das métricas relevantes". Cada `Resultado` leva `extras` com o que fizer sentido para o processo (histogramas na equalização, Laplaciano ajustado no realce, gradiente no Sobel) e o `tempo_ms`. Métricas de comparação entre original e resultado (PSNR, MSE) podem ser calculadas pelo core e exibidas na interface.

## Tempo de execução

- **Processamento**: medido em `Processo.executar` com `time.perf_counter()` e devolvido como `tempo_ms`; a interface mostra esse valor (é uma das métricas exibidas).
- **Rede e renderização**: medido no front com `performance.now()` entre o envio e a imagem exibida.
- Com os dois números dá para saber se a lentidão está no algoritmo ou na interface. Filtros na frequência usam FFT (`numpy.fft`) e filtros no espaço usam as funções vetorizadas da biblioteca. A mediana adaptativa, sem função pronta, é a candidata a ficar lenta: vetorizar ou usar `numba` se passar do limite.
