import { BancoSnapshots, comparar, type ResultadoComparacao } from "./snapshot.ts";

// Demo determinística, offline, dados fictícios fixos.
// Data de referência fixa: 2026-12-16. Idêntico a exemplo/saidas.json
// (conferido em teste).
export const DATA_REFERENCIA = "2026-12-16";
export const NOME_DEMO = "recibo-da-padaria";

export const ANTES_DEMO = {
  cliente: "Marina",
  itens: ["pão francês", "café"],
  pagamento: "pix",
  total: 18.5,
};

export const DEPOIS_DEMO = {
  cliente: "Marina",
  entrega: "balcão",
  itens: ["bolo de cenoura", "pão francês", "café"],
  pagamento: "cartão",
  total: 32.9,
};

export interface RelatorioDemo {
  agente: string;
  dataReferencia: string;
  nome: string;
  antes: typeof ANTES_DEMO;
  depois: typeof DEPOIS_DEMO;
  resultado: ResultadoComparacao;
  fluxo: { estadoAoVerificar: string; estadoAoRejeitar: string; pendenciaAposRejeitar: boolean; estadoAoAprovar: string; vereditoAposAprovar: string };
}

export function relatorioDemo(): RelatorioDemo {
  const banco = new BancoSnapshots(() => `${DATA_REFERENCIA}T09:00:00.000Z`);
  banco.gravar(NOME_DEMO, ANTES_DEMO);
  const verificacao = banco.verificar(NOME_DEMO, DEPOIS_DEMO);
  const estadoRejeitado = banco.rejeitar(NOME_DEMO).estado;
  const pendencia = banco.obter(NOME_DEMO)?.pendencia ?? false;
  const estadoAprovado = banco.aprovar(NOME_DEMO, DEPOIS_DEMO).estado;
  const reverificacao = banco.verificar(NOME_DEMO, DEPOIS_DEMO);
  return {
    agente: "ara737",
    dataReferencia: DATA_REFERENCIA,
    nome: NOME_DEMO,
    antes: ANTES_DEMO,
    depois: DEPOIS_DEMO,
    resultado: verificacao.resultado,
    fluxo: {
      estadoAoVerificar: verificacao.estado,
      estadoAoRejeitar: estadoRejeitado,
      pendenciaAposRejeitar: pendencia,
      estadoAoAprovar: estadoAprovado,
      vereditoAposAprovar: reverificacao.resultado.veredito,
    },
  };
}

const SIMBOLO: Record<string, string> = { adicao: "+", remocao: "-", alteracao: "~" };

export function resumoTexto(r: ResultadoComparacao): string {
  const c = r.contagens;
  const linhas = [
    `Snapshot "${r.nome}": veredito ${r.veredito.toUpperCase()}`,
    `Linhas iguais: ${c.iguais} · adições: ${c.adicoes} · remoções: ${c.remocoes} · alterações: ${c.alteracoes}`,
  ];
  for (const m of r.mudancas) {
    if (m.tipo === "alteracao") {
      linhas.push(`  ${SIMBOLO[m.tipo]} linha ${m.numeroAntes}→${m.numeroDepois}: ${m.antes?.trim()}  ⇒  ${m.depois?.trim()}`);
    } else if (m.tipo === "adicao") {
      linhas.push(`  ${SIMBOLO[m.tipo]} linha ${m.numeroDepois}: ${m.depois?.trim()}`);
    } else {
      linhas.push(`  ${SIMBOLO[m.tipo]} linha ${m.numeroAntes}: ${m.antes?.trim()}`);
    }
  }
  if (r.veredito === "igual") linhas.push("  Nenhuma mudança inesperada: a foto saiu igualzinha.");
  else linhas.push("  Aprove para atualizar o snapshot guardado ou rejeite para manter e marcar pendência.");
  return linhas.join("\n") + "\n";
}

export function demoTexto(): string {
  const d = relatorioDemo();
  return [
    `ARA 737 · Snapshot Testing — demo de ${d.dataReferencia} (dados fictícios)`,
    resumoTexto(d.resultado).trimEnd(),
    `Fluxo: verificar → ${d.fluxo.estadoAoVerificar} · rejeitar → ${d.fluxo.estadoAoRejeitar} (pendência: ${d.fluxo.pendenciaAposRejeitar ? "sim" : "não"}) · aprovar → ${d.fluxo.estadoAoAprovar} · verificar de novo → ${d.fluxo.vereditoAposAprovar}`,
    "",
  ].join("\n");
}

export { comparar };
