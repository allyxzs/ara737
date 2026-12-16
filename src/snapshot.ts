// Núcleo do ARA 737 — Snapshot Testing.
// Grava saídas (texto ou JSON), compara linha a linha com LCS,
// classifica cada mudança e conduz o fluxo aprovar/rejeitar.

export type TipoLinha = "igual" | "adicao" | "remocao";
export type TipoMudanca = "adicao" | "remocao" | "alteracao";
export type Veredito = "igual" | "mudou";
export type EstadoSnapshot = "novo" | "igual" | "pendente" | "aprovado" | "rejeitado";

export interface LinhaDiff {
  tipo: TipoLinha;
  linha: string;
  numeroAntes: number | null;
  numeroDepois: number | null;
}

export interface Mudanca {
  tipo: TipoMudanca;
  antes: string | null;
  depois: string | null;
  numeroAntes: number | null;
  numeroDepois: number | null;
}

export interface Contagens {
  iguais: number;
  adicoes: number;
  remocoes: number;
  alteracoes: number;
}

export interface ResultadoComparacao {
  nome: string;
  veredito: Veredito;
  contagens: Contagens;
  diff: LinhaDiff[];
  mudancas: Mudanca[];
}

export interface RegistroSnapshot {
  nome: string;
  linhas: string[];
  estado: EstadoSnapshot;
  pendencia: boolean;
  atualizadoEm: string;
}

const MAX_LINHAS = 2000;

/** Ordena chaves de objetos recursivamente para um JSON estável. */
export function ordenarChaves(valor: unknown): unknown {
  if (Array.isArray(valor)) return valor.map(ordenarChaves);
  if (valor !== null && typeof valor === "object") {
    const saida: Record<string, unknown> = {};
    for (const chave of Object.keys(valor as Record<string, unknown>).sort()) {
      saida[chave] = ordenarChaves((valor as Record<string, unknown>)[chave]);
    }
    return saida;
  }
  return valor;
}

/** Converte uma saída (texto, JSON ou valor) em linhas normalizadas. */
export function normalizar(entrada: unknown): string[] {
  let texto: string;
  if (typeof entrada === "string") {
    texto = entrada.replace(/\r\n?/g, "\n");
    const aparado = texto.trim();
    if (aparado.startsWith("{") || aparado.startsWith("[")) {
      try {
        texto = JSON.stringify(ordenarChaves(JSON.parse(aparado)), null, 2);
      } catch {
        // Não é JSON válido: trata como texto puro.
      }
    }
  } else if (entrada === undefined || entrada === null) {
    texto = "";
  } else {
    texto = JSON.stringify(ordenarChaves(entrada), null, 2) ?? "";
  }
  const linhas = texto.replace(/\n+$/, "").split("\n");
  const resultado = linhas.length === 1 && linhas[0] === "" ? [] : linhas;
  if (resultado.length > MAX_LINHAS) {
    throw new Error(`saída grande demais: ${resultado.length} linhas (máximo ${MAX_LINHAS})`);
  }
  return resultado;
}

/** Diff linha a linha via maior subsequência comum (LCS). */
export function diffLinhas(antes: string[], depois: string[]): LinhaDiff[] {
  const n = antes.length;
  const m = depois.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = antes[i] === depois[j]
        ? dp[i + 1][j + 1] + 1
        : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const diff: LinhaDiff[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (antes[i] === depois[j]) {
      diff.push({ tipo: "igual", linha: antes[i], numeroAntes: i + 1, numeroDepois: j + 1 });
      i++; j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      diff.push({ tipo: "remocao", linha: antes[i], numeroAntes: i + 1, numeroDepois: null });
      i++;
    } else {
      diff.push({ tipo: "adicao", linha: depois[j], numeroAntes: null, numeroDepois: j + 1 });
      j++;
    }
  }
  while (i < n) { diff.push({ tipo: "remocao", linha: antes[i], numeroAntes: i + 1, numeroDepois: null }); i++; }
  while (j < m) { diff.push({ tipo: "adicao", linha: depois[j], numeroAntes: null, numeroDepois: j + 1 }); j++; }
  return diff;
}

/**
 * Classifica o diff: blocos de remoções seguidos de adições são pareados
 * como alterações; o excedente vira adição ou remoção pura.
 */
export function classificar(diff: LinhaDiff[]): { mudancas: Mudanca[]; contagens: Contagens } {
  const mudancas: Mudanca[] = [];
  const contagens: Contagens = { iguais: 0, adicoes: 0, remocoes: 0, alteracoes: 0 };
  let k = 0;
  while (k < diff.length) {
    if (diff[k].tipo === "igual") { contagens.iguais++; k++; continue; }
    const removidas: LinhaDiff[] = [];
    const adicionadas: LinhaDiff[] = [];
    while (k < diff.length && diff[k].tipo === "remocao") removidas.push(diff[k++]);
    while (k < diff.length && diff[k].tipo === "adicao") adicionadas.push(diff[k++]);
    // Bloco só de adições (sem remoção antes) também cai aqui.
    const pares = Math.min(removidas.length, adicionadas.length);
    for (let p = 0; p < pares; p++) {
      mudancas.push({
        tipo: "alteracao",
        antes: removidas[p].linha, depois: adicionadas[p].linha,
        numeroAntes: removidas[p].numeroAntes, numeroDepois: adicionadas[p].numeroDepois,
      });
      contagens.alteracoes++;
    }
    for (let p = pares; p < removidas.length; p++) {
      mudancas.push({ tipo: "remocao", antes: removidas[p].linha, depois: null, numeroAntes: removidas[p].numeroAntes, numeroDepois: null });
      contagens.remocoes++;
    }
    for (let p = pares; p < adicionadas.length; p++) {
      mudancas.push({ tipo: "adicao", antes: null, depois: adicionadas[p].linha, numeroAntes: null, numeroDepois: adicionadas[p].numeroDepois });
      contagens.adicoes++;
    }
  }
  return { mudancas, contagens };
}

/** Compara duas saídas e devolve veredito, contagens, diff e mudanças. */
export function comparar(antes: unknown, depois: unknown, nome = "saida"): ResultadoComparacao {
  const diff = diffLinhas(normalizar(antes), normalizar(depois));
  const { mudancas, contagens } = classificar(diff);
  return {
    nome,
    veredito: mudancas.length === 0 ? "igual" : "mudou",
    contagens,
    diff,
    mudancas,
  };
}

/**
 * Banco de snapshots em memória (serializável para JSON).
 * Fluxo: gravar → verificar → aprovar (atualiza o guardado)
 * ou rejeitar (mantém o guardado e marca pendência).
 */
export class BancoSnapshots {
  private registros = new Map<string, RegistroSnapshot>();

  private relogio: () => string;
  constructor(relogio: () => string = () => new Date().toISOString()) {
    this.relogio = relogio;
  }

  gravar(nome: string, saida: unknown): RegistroSnapshot {
    const registro: RegistroSnapshot = {
      nome, linhas: normalizar(saida), estado: "novo", pendencia: false,
      atualizadoEm: this.relogio(),
    };
    this.registros.set(nome, registro);
    return registro;
  }

  obter(nome: string): RegistroSnapshot | null {
    return this.registros.get(nome) ?? null;
  }

  listar(): RegistroSnapshot[] {
    return [...this.registros.values()].sort((a, b) => a.nome.localeCompare(b.nome));
  }

  /** Compara a saída nova com o snapshot guardado (grava se for a 1ª vez). */
  verificar(nome: string, saida: unknown): { resultado: ResultadoComparacao; estado: EstadoSnapshot } {
    const existente = this.registros.get(nome);
    if (!existente) {
      this.gravar(nome, saida);
      const resultado = comparar(saida, saida, nome);
      return { resultado, estado: "novo" };
    }
    const resultado = comparar(existente.linhas.join("\n"), saida, nome);
    existente.estado = resultado.veredito === "igual" ? "igual" : "pendente";
    existente.pendencia = resultado.veredito !== "igual";
    return { resultado, estado: existente.estado };
  }

  /** Aprova a saída nova: ela vira o snapshot guardado. */
  aprovar(nome: string, saida: unknown): RegistroSnapshot {
    const registro: RegistroSnapshot = {
      nome, linhas: normalizar(saida), estado: "aprovado", pendencia: false,
      atualizadoEm: this.relogio(),
    };
    this.registros.set(nome, registro);
    return registro;
  }

  /** Rejeita: mantém o snapshot guardado e marca pendência. */
  rejeitar(nome: string): RegistroSnapshot {
    const existente = this.registros.get(nome);
    if (!existente) throw new Error(`snapshot desconhecido: ${nome}`);
    existente.estado = "rejeitado";
    existente.pendencia = true;
    return existente;
  }

  paraJSON(): string {
    return JSON.stringify({ snapshots: this.listar() }, null, 2) + "\n";
  }

  static deJSON(texto: string, relogio?: () => string): BancoSnapshots {
    const banco = new BancoSnapshots(relogio);
    const dados = JSON.parse(texto) as { snapshots?: RegistroSnapshot[] };
    for (const r of dados.snapshots ?? []) banco.registros.set(r.nome, r);
    return banco;
  }
}
