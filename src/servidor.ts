import { createServer, type Server, type ServerResponse } from "node:http";
import { BancoSnapshots, comparar } from "./snapshot.ts";
import { ANTES_DEMO, NOME_DEMO, relatorioDemo } from "./demo.ts";
import { paginaHTML } from "./pagina.ts";

export const PORTA = 7370;

function json(res: ServerResponse, valor: unknown, status = 200): void {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(valor, null, 2));
}

function lerCorpo(req: import("node:http").IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let corpo = "";
    req.on("data", (c) => { corpo += c; if (corpo.length > 2_000_000) req.destroy(); });
    req.on("end", () => {
      try { resolve(JSON.parse(corpo || "{}") as Record<string, unknown>); }
      catch { reject(new Error("json")); }
    });
    req.on("error", reject);
  });
}

export function criarServidor(): Server {
  // Banco em memória, semeado com o snapshot da demo.
  const banco = new BancoSnapshots();
  banco.gravar(NOME_DEMO, ANTES_DEMO);
  return createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const rota = url.pathname;
    if (rota === "/" && req.method === "GET") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(paginaHTML());
    } else if (rota === "/api/health") {
      json(res, { ok: true, agente: "ara737", porta: PORTA });
    } else if (rota === "/api/demo") {
      json(res, relatorioDemo());
    } else if (rota === "/api/comparar" && req.method === "POST") {
      lerCorpo(req).then(({ nome, antes, depois }) => {
        if (antes === undefined || depois === undefined) {
          return json(res, { erro: 'informe {"antes": ..., "depois": ...}' }, 400);
        }
        json(res, comparar(antes, depois, String(nome ?? "saida")));
      }).catch(() => json(res, { erro: "JSON inválido" }, 400));
    } else if (rota === "/api/aprovar" && req.method === "POST") {
      lerCorpo(req).then(({ nome, depois }) => {
        if (depois === undefined) return json(res, { erro: 'informe {"nome": "...", "depois": ...}' }, 400);
        const registro = banco.aprovar(String(nome ?? NOME_DEMO), depois);
        json(res, { nome: registro.nome, estado: registro.estado, pendencia: registro.pendencia, linhas: registro.linhas });
      }).catch(() => json(res, { erro: "JSON inválido" }, 400));
    } else if (rota === "/api/rejeitar" && req.method === "POST") {
      lerCorpo(req).then(({ nome }) => {
        try {
          const registro = banco.rejeitar(String(nome ?? NOME_DEMO));
          json(res, { nome: registro.nome, estado: registro.estado, pendencia: registro.pendencia, linhas: registro.linhas });
        } catch (e) {
          json(res, { erro: (e as Error).message }, 404);
        }
      }).catch(() => json(res, { erro: "JSON inválido" }, 400));
    } else {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("não encontrado");
    }
  });
}

export function servir(): void {
  criarServidor().listen(PORTA, "127.0.0.1", () =>
    console.log(`ARA 737 Snapshot Testing em http://127.0.0.1:${PORTA} (só localhost)`));
}
