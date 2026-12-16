import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BancoSnapshots, comparar, diffLinhas, normalizar } from "../src/snapshot.ts";
import { ANTES_DEMO, DEPOIS_DEMO, demoTexto, relatorioDemo } from "../src/demo.ts";
import { graficoSVG } from "../src/grafico.ts";

test("normalizar ordena chaves do JSON e aceita texto puro", () => {
  assert.deepEqual(normalizar({ b: 1, a: { d: 4, c: 3 } }),
    ["{", '  "a": {', '    "c": 3,', '    "d": 4', "  },", '  "b": 1', "}"]);
  assert.deepEqual(normalizar("linha 1\r\nlinha 2\n"), ["linha 1", "linha 2"]);
  assert.deepEqual(normalizar('{"b":1,"a":2}'), normalizar({ a: 2, b: 1 }));
  assert.deepEqual(normalizar(""), []);
});

test("diff LCS mantém a subsequência comum e numera as linhas", () => {
  const diff = diffLinhas(["a", "b", "c", "d"], ["a", "x", "c", "d", "e"]);
  assert.deepEqual(diff.map((d) => d.tipo), ["igual", "remocao", "adicao", "igual", "igual", "adicao"]);
  assert.equal(diff[1].numeroAntes, 2);
  assert.equal(diff[2].numeroDepois, 2);
  assert.equal(diff[5].numeroDepois, 5);
});

test("classificação: adição, remoção e alteração pareada", () => {
  const r = comparar("nome: Ana\nidade: 30\ncidade: Recife", "nome: Ana\nidade: 31\ncidade: Recife\nemail: ana@exemplo");
  assert.equal(r.veredito, "mudou");
  assert.deepEqual(r.contagens, { iguais: 2, adicoes: 1, remocoes: 0, alteracoes: 1 });
  assert.equal(r.mudancas[0].tipo, "alteracao");
  assert.equal(r.mudancas[0].antes, "idade: 30");
  const removido = comparar("a\nb\nc", "a\nc");
  assert.deepEqual(removido.contagens, { iguais: 2, adicoes: 0, remocoes: 1, alteracoes: 0 });
  assert.equal(removido.mudancas[0].tipo, "remocao");
});

test("saídas iguais têm veredito igual, mesmo com chaves fora de ordem", () => {
  const r = comparar({ a: 1, b: [1, 2] }, { b: [1, 2], a: 1 });
  assert.equal(r.veredito, "igual");
  assert.equal(r.mudancas.length, 0);
});

test("fluxo aprovar atualiza o guardado; rejeitar mantém e marca pendência", () => {
  const banco = new BancoSnapshots(() => "2026-12-16T09:00:00.000Z");
  assert.equal(banco.verificar("recibo", "total: 10").estado, "novo");
  assert.equal(banco.verificar("recibo", "total: 10").estado, "igual");
  const pendente = banco.verificar("recibo", "total: 12");
  assert.equal(pendente.estado, "pendente");
  assert.equal(pendente.resultado.veredito, "mudou");
  const rejeitado = banco.rejeitar("recibo");
  assert.equal(rejeitado.estado, "rejeitado");
  assert.equal(rejeitado.pendencia, true);
  assert.deepEqual(rejeitado.linhas, ["total: 10"]);
  const aprovado = banco.aprovar("recibo", "total: 12");
  assert.equal(aprovado.estado, "aprovado");
  assert.equal(aprovado.pendencia, false);
  assert.deepEqual(aprovado.linhas, ["total: 12"]);
  assert.equal(banco.verificar("recibo", "total: 12").resultado.veredito, "igual");
  assert.throws(() => banco.rejeitar("inexistente"), /desconhecido/);
});

test("banco serializa e volta igual (paraJSON/deJSON)", () => {
  const banco = new BancoSnapshots(() => "2026-12-16T09:00:00.000Z");
  banco.gravar("a", { x: 1 });
  banco.gravar("b", "texto");
  const volta = BancoSnapshots.deJSON(banco.paraJSON());
  assert.deepEqual(volta.listar(), banco.listar());
});

test("demo é determinística e bate com exemplo/saidas.json", () => {
  assert.equal(demoTexto(), demoTexto());
  const exemplo = JSON.parse(readFileSync(new URL("../exemplo/saidas.json", import.meta.url), "utf8"));
  assert.deepEqual(exemplo.antes, ANTES_DEMO);
  assert.deepEqual(exemplo.depois, DEPOIS_DEMO);
  const d = relatorioDemo();
  assert.equal(d.resultado.veredito, "mudou");
  assert.deepEqual(d.resultado.contagens, { iguais: 7, adicoes: 2, remocoes: 0, alteracoes: 2 });
  assert.equal(d.fluxo.estadoAoVerificar, "pendente");
  assert.equal(d.fluxo.pendenciaAposRejeitar, true);
  assert.equal(d.fluxo.vereditoAposAprovar, "igual");
});

test("grafico é determinístico e traz as contagens da demo", () => {
  assert.equal(graficoSVG(), graficoSVG());
  assert.match(graficoSVG(), /ARA 737/);
  assert.match(graficoSVG(), /adições/);
});
