# ARA 737 · Snapshot Testing

![Demonstração: a foto sai da câmera, revela e o diff aparece](assets/demo.gif)

<img src="assets/logo.svg" alt="Logo do ARA 737: câmera instantânea com foto saindo" width="96">

> **Mudanças inesperadas de saída detectadas na hora.**
> Tire a foto da saída hoje; amanhã, compare a foto nova com a guardada —
> se algo mudou sem você pedir, a câmera apita antes de ir para produção.

O ARA 737 é um agente local de *snapshot testing*: ele grava a saída de
uma função, API ou relatório (texto ou JSON), compara a saída nova linha
a linha com a guardada e classifica cada diferença como **adição**,
**remoção** ou **alteração**. Aí você decide nos botões físicos da
câmera instantânea: **aprovar** atualiza o snapshot guardado;
**rejeitar** mantém o guardado e marca a pendência para investigar.

Tudo roda na sua máquina, só com a biblioteca padrão do Node.js
(TypeScript com *type stripping*, zero dependências), sem rede externa,
sem CDN e sem telemetria.

## O que ele faz

- **Grava snapshots** de saídas em texto puro ou JSON — objetos têm as
  chaves ordenadas recursivamente, então reordenar chaves não gera
  falso alarme.
- **Compara linha a linha** com diff por maior subsequência comum
  (LCS), numerando as linhas dos dois lados.
- **Classifica cada mudança**: blocos de linhas removidas seguidos de
  adicionadas são pareados como *alterações*; o excedente vira adição
  ou remoção pura.
- **Resumo com contagens e veredito** (`igual` ou `mudou`), pronto para
  colar num relatório ou travar um CI.
- **Fluxo aprovar/rejeitar** com banco de snapshots serializável em
  JSON (`--banco snapshots.json`): aprovar substitui o guardado;
  rejeitar preserva o guardado e deixa `pendencia: true` registrada.
- **Interface de câmera instantânea** em `127.0.0.1:7370`: corpo creme
  com faixa arco-íris, lente, flash, fenda de saída, duas fotos
  revelando lado a lado (antes/depois) com legenda manuscrita, linhas
  de diff marcadas nas fotos, carimbo `MUDOU!`/`APROVADO`/`PENDENTE` e
  botões físicos de aprovar/rejeitar. As saídas editáveis ficam num
  rolo de filme com furos de arrasto.

## Exemplo conferido (demo)

Dados fictícios fixos, data de referência 2026-12-16 — a saída abaixo é
a real de `./bin/ara737 demo`:

```text
ARA 737 · Snapshot Testing — demo de 2026-12-16 (dados fictícios)
Snapshot "recibo-da-padaria": veredito MUDOU
Linhas iguais: 7 · adições: 2 · remoções: 0 · alterações: 2
  + linha 3: "entrega": "balcão",
  + linha 5: "bolo de cenoura",
  ~ linha 7→9: "pagamento": "pix",  ⇒  "pagamento": "cartão",
  ~ linha 8→10: "total": 18.5  ⇒  "total": 32.9
  Aprove para atualizar o snapshot guardado ou rejeite para manter e marcar pendência.
Fluxo: verificar → pendente · rejeitar → rejeitado (pendência: sim) · aprovar → aprovado · verificar de novo → igual
```

O mesmo par antes/depois está em [`exemplo/saidas.json`](exemplo/saidas.json)
e pode ser comparado direto:

```sh
./bin/ara737 comparar exemplo/saidas.json
# com banco em disco e decisão registrada:
./bin/ara737 comparar exemplo/saidas.json --banco snapshots.json --rejeitar
./bin/ara737 comparar exemplo/saidas.json --banco snapshots.json --aprovar
```

## A câmera

![Print da interface: câmera instantânea e as fotos antes/depois](assets/print.png)

![Gráfico das linhas da demo por tipo, gerado pelo próprio código](assets/grafico.svg)

## Como rodar

Requer Node.js 22.18 ou mais novo (type stripping nativo). Sem instalar nada:

```sh
./bin/ara737 demo                              # demo determinística
./bin/ara737 comparar exemplo/saidas.json      # compara antes × depois
./bin/ara737 grafico > assets/grafico.svg      # gráfico determinístico
./bin/ara737 serve                             # http://127.0.0.1:7370
./bin/ara737 --help
```

Ou pelos atalhos do `Makefile`: `make demo`, `make serve`, `make test`,
`make grafico`, `make assets`, `make check`.

O arquivo de comparação é JSON no formato
`{"nome": "...", "antes": ..., "depois": ...}`, em que `antes` e
`depois` podem ser texto ou qualquer valor JSON.

## API JSON (só localhost)

| Rota | Descrição |
| --- | --- |
| `GET /api/health` | `{"ok":true,"agente":"ara737","porta":7370}` |
| `GET /api/demo` | relatório completo da demo (antes, depois, resultado, fluxo) |
| `POST /api/comparar` | corpo `{"nome":"...","antes":...,"depois":...}` → veredito, contagens, diff e mudanças |
| `POST /api/aprovar` | corpo `{"nome":"...","depois":...}` → atualiza o snapshot guardado |
| `POST /api/rejeitar` | corpo `{"nome":"..."}` → mantém o guardado e marca pendência |

## Testes

```sh
node --test tests/*.test.ts   # ou: make test
make check                    # testes + grafico confere byte a byte + demo + exemplo
```

São 9 testes cobrindo o núcleo (normalização, diff LCS, classificação,
aprovar/rejeitar, serialização do banco), a demo e o gráfico
determinísticos e o servidor (health, demo, comparar, aprovar,
rejeitar e a página da câmera).

## Privacidade

Local e privado por desenho: o servidor escuta só em `127.0.0.1:7370`,
não há chamadas de rede, CDN, fontes externas nem telemetria. Suas
saídas e snapshots nunca saem da máquina; o banco em disco é um JSON
comum, seu, no caminho que você indicar.

## Estrutura

```text
src/snapshot.ts   núcleo: normalizar, diff LCS, classificar, banco aprovar/rejeitar
src/demo.ts       demo determinística (recibo-da-padaria, 2026-12-16)
src/pagina.ts     a câmera instantânea e as fotos revelando
src/servidor.ts   HTTP local + API JSON
src/grafico.ts    grafico.svg determinístico
src/main.ts       CLI (demo, comparar, grafico, serve)
exemplo/          saidas.json de exemplo (antes/depois)
tools/            make_assets.py (PIL: print.png e demo.gif)
assets/           logo.svg, print.png, demo.gif, grafico.svg
tests/            testes do núcleo e do servidor
```

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja [`LICENSE`](LICENSE).
