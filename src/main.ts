import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { BancoSnapshots, comparar } from "./snapshot.ts";
import { demoTexto, resumoTexto } from "./demo.ts";
import { graficoSVG } from "./grafico.ts";
import { servir, PORTA } from "./servidor.ts";

export const VERSAO = "1.0.0";

const USO = `ARA 737 — Snapshot Testing (câmera instantânea)
Mudanças inesperadas de saída detectadas na hora. Nada sai da máquina.

Uso:
  ara737 demo                          comparação determinística do exemplo
  ara737 comparar <saidas.json>        compara "antes" × "depois" do arquivo
  ara737 comparar <saidas.json> --banco <snapshots.json> [--aprovar|--rejeitar]
                                       usa/grava o banco de snapshots em disco;
                                       --aprovar atualiza o guardado,
                                       --rejeitar mantém e marca pendência
  ara737 grafico                       SVG das linhas da demo (stdout)
  ara737 serve                         interface web em http://127.0.0.1:${PORTA}
  ara737 --version | --help

O arquivo de saídas é JSON: {"nome": "...", "antes": ..., "depois": ...}
("antes"/"depois" podem ser texto ou JSON qualquer.)
`;

const [comando, ...resto] = process.argv.slice(2);
switch (comando) {
  case undefined:
  case "--help":
  case "-h":
    process.stdout.write(USO);
    break;
  case "--version":
  case "-v":
    console.log("ara737", VERSAO);
    break;
  case "demo":
    process.stdout.write(demoTexto());
    break;
  case "grafico":
    process.stdout.write(graficoSVG());
    break;
  case "serve":
    servir();
    break;
  case "comparar": {
    const arquivo = resto.find((a) => !a.startsWith("--"));
    if (!arquivo) { console.error("informe o arquivo JSON de saídas"); process.exit(1); }
    const dados = JSON.parse(readFileSync(arquivo, "utf8")) as {
      nome?: string; antes?: unknown; depois?: unknown;
    };
    if (dados.antes === undefined || dados.depois === undefined) {
      console.error('o arquivo precisa de "antes" e "depois"');
      process.exit(1);
    }
    const nome = String(dados.nome ?? "saida");
    const idxBanco = resto.indexOf("--banco");
    if (idxBanco >= 0 && resto[idxBanco + 1]) {
      const caminhoBanco = resto[idxBanco + 1];
      const banco = existsSync(caminhoBanco)
        ? BancoSnapshots.deJSON(readFileSync(caminhoBanco, "utf8"))
        : new BancoSnapshots();
      if (!banco.obter(nome)) banco.gravar(nome, dados.antes);
      const { resultado, estado } = banco.verificar(nome, dados.depois);
      process.stdout.write(resumoTexto(resultado));
      console.log(`Estado do snapshot: ${estado}`);
      if (resto.includes("--aprovar")) {
        banco.aprovar(nome, dados.depois);
        console.log("Aprovado: o snapshot guardado foi atualizado.");
      } else if (resto.includes("--rejeitar")) {
        banco.rejeitar(nome);
        console.log("Rejeitado: snapshot guardado mantido, pendência marcada.");
      }
      writeFileSync(caminhoBanco, banco.paraJSON());
    } else {
      process.stdout.write(resumoTexto(comparar(dados.antes, dados.depois, nome)));
    }
    break;
  }
  default:
    console.error("comando desconhecido:", comando);
    process.stdout.write(USO);
    process.exit(1);
}
