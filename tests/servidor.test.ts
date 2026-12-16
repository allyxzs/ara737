import { test } from "node:test";
import assert from "node:assert/strict";
import { criarServidor } from "../src/servidor.ts";

test("health, demo, comparar, aprovar, rejeitar e página da câmera", async () => {
  const srv = criarServidor();
  await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
  const porta = (srv.address() as { port: number }).port;
  const base = `http://127.0.0.1:${porta}`;
  const post = (rota: string, corpo: unknown) =>
    fetch(base + rota, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
  try {
    const health = await (await fetch(`${base}/api/health`)).json() as any;
    assert.deepEqual(health, { ok: true, agente: "ara737", porta: 7370 });

    const demo = await (await fetch(`${base}/api/demo`)).json() as any;
    assert.equal(demo.resultado.veredito, "mudou");
    assert.equal(demo.resultado.contagens.alteracoes, 2);

    const comp = await (await post("/api/comparar", { nome: "x", antes: "a\nb", depois: "a\nc\nd" })).json() as any;
    assert.equal(comp.veredito, "mudou");
    assert.equal(comp.contagens.alteracoes, 1);
    assert.equal(comp.contagens.adicoes, 1);

    const invalido = await post("/api/comparar", { antes: 1 });
    assert.equal(invalido.status, 400);

    const rejeitado = await (await post("/api/rejeitar", { nome: "recibo-da-padaria" })).json() as any;
    assert.equal(rejeitado.estado, "rejeitado");
    assert.equal(rejeitado.pendencia, true);

    const aprovado = await (await post("/api/aprovar", { nome: "recibo-da-padaria", depois: { total: 32.9 } })).json() as any;
    assert.equal(aprovado.estado, "aprovado");
    assert.equal(aprovado.pendencia, false);
    assert.ok(aprovado.linhas.some((l: string) => l.includes("32.9")));

    const pagina = await (await fetch(`${base}/`)).text();
    assert.match(pagina, /Snapshot Testing/);
    assert.match(pagina, /class="camera"/);
    assert.match(pagina, /foto antes|antes — recibo-da-padaria/);
    assert.match(pagina, /APROVAR/);
    assert.match(pagina, /REJEITAR/);
    assert.doesNotMatch(pagina, /https?:\/\/cdn|src="http/);
  } finally {
    srv.close();
  }
});
