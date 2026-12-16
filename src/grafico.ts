import { relatorioDemo } from "./demo.ts";

// Gráfico determinístico: quatro fotos instantâneas, uma por tipo de
// linha da demo, com a altura da "imagem" proporcional à contagem.
export function graficoSVG(): string {
  const r = relatorioDemo().resultado;
  const c = r.contagens;
  const itens: [string, number, string][] = [
    ["iguais", c.iguais, "#5b7a8c"],
    ["adições", c.adicoes, "#2e7d4f"],
    ["remoções", c.remocoes, "#c62f24"],
    ["alterações", c.alteracoes, "#e8912d"],
  ];
  const max = Math.max(1, ...itens.map(([, n]) => n));
  const partes = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="380" viewBox="0 0 720 380">`,
    `<rect width="720" height="380" fill="#e9dec9"/>`,
    `<text x="24" y="38" font-family="Georgia,serif" font-size="20" fill="#3a3128">ARA 737 — linhas da demo por tipo</text>`,
    `<text x="24" y="62" font-family="monospace" font-size="13" fill="#7a6a52">snapshot "${r.nome}" · veredito ${r.veredito} · foto antes × depois</text>`,
  ];
  itens.forEach(([rotulo, n, cor], i) => {
    const x = 44 + i * 172;
    const alturaImagem = 24 + Math.round((n / max) * 150);
    const yImagem = 96 + (174 - alturaImagem);
    const giro = i % 2 === 0 ? -2 : 1.6;
    partes.push(`<g transform="rotate(${giro} ${x + 65} 210)">`);
    partes.push(`<rect x="${x}" y="84" width="130" height="238" fill="#fffdf6" stroke="#d8c9a3"/>`);
    partes.push(`<rect x="${x + 12}" y="96" width="106" height="174" fill="#20242a"/>`);
    partes.push(`<rect x="${x + 12}" y="${yImagem}" width="106" height="${alturaImagem}" fill="${cor}"/>`);
    partes.push(`<text x="${x + 65}" y="300" text-anchor="middle" font-family="'Segoe Print','Comic Sans MS',cursive" font-size="16" fill="#31456b">${rotulo}</text>`);
    partes.push(`<text x="${x + 65}" y="320" text-anchor="middle" font-family="monospace" font-size="17" fill="#3a3128">${n}</text>`);
    partes.push(`</g>`);
  });
  partes.push("</svg>", "");
  return partes.join("\n");
}
