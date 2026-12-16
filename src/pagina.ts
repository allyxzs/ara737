import { relatorioDemo } from "./demo.ts";
import type { LinhaDiff } from "./snapshot.ts";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function linhasFoto(diff: LinhaDiff[], lado: "antes" | "depois"): string {
  return diff
    .filter((d) => lado === "antes" ? d.tipo !== "adicao" : d.tipo !== "remocao")
    .map((d) => {
      const classe = d.tipo === "igual" ? "ok" : d.tipo === "adicao" ? "mais" : "menos";
      const sinal = d.tipo === "adicao" ? "+ " : d.tipo === "remocao" ? "− " : "  ";
      return `<span class="linha ${classe}">${esc(sinal + d.linha)}</span>`;
    })
    .join("");
}

// Câmera instantânea: corpo creme com faixa arco-íris, lente, flash,
// fenda de saída e duas fotos revelando lado a lado com legenda à mão.
export function paginaHTML(): string {
  const d = relatorioDemo();
  const r = d.resultado;
  const c = r.contagens;
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>ARA 737 — Snapshot Testing</title>
<style>
*{box-sizing:border-box}
body{margin:0;color:#3a3128;font-family:Georgia,'Times New Roman',serif;
background:#e9dec9 radial-gradient(#d9c9a8 1.2px,transparent 1.3px);background-size:26px 26px}
.mesa{max-width:1080px;margin:0 auto;padding:26px 16px 0}
h1{margin:0;font-size:34px;letter-spacing:.5px;text-align:center}
.sub{text-align:center;color:#7a6a52;font-style:italic;margin:6px 0 18px}
/* --- a câmera --- */
.camera{position:relative;width:430px;max-width:94vw;margin:0 auto;background:#f4ecd9;
border:3px solid #c9b48c;border-radius:26px 26px 14px 14px;
box-shadow:0 14px 28px #0003,inset 0 2px 0 #fff;padding:20px 22px 34px;overflow:hidden}
.faixa{position:absolute;left:44px;top:0;bottom:34px;width:26px;
background:linear-gradient(#d64541 0 20%,#e8912d 20% 40%,#e8c832 40% 60%,#3f9e5f 60% 80%,#2d6fa8 80% 100%)}
.visor{position:absolute;top:18px;right:96px;width:44px;height:26px;background:#2b2b2b;border-radius:6px;
box-shadow:inset 0 0 0 3px #555,inset 0 0 8px #7fb2d9}
.flash{position:absolute;top:16px;right:22px;width:58px;height:34px;border-radius:6px;
background:repeating-linear-gradient(90deg,#fdf6d8 0 6px,#e8d9a0 6px 8px);border:2px solid #c9b48c}
.lente{width:150px;height:150px;margin:16px auto 4px;border-radius:50%;position:relative;
background:radial-gradient(circle at 38% 34%,#9fd4e8 0 12%,#2d6fa8 13% 26%,#173a52 27% 46%,#0d0d0d 47% 62%,#3c3c3c 63% 72%,#141414 73% 100%);
box-shadow:0 0 0 8px #222,0 0 0 13px #d8c9a3,0 8px 16px #0004}
.lente::after{content:"737 · f/2.8 · snapshot";position:absolute;inset:auto 0 -26px;text-align:center;
font-family:'Courier New',monospace;font-size:11px;letter-spacing:2px;color:#7a6a52}
.disparador{position:absolute;left:96px;bottom:64px;width:44px;height:44px;border-radius:50%;cursor:pointer;
background:radial-gradient(circle at 36% 30%,#ff8a7a,#c62f24 65%);border:3px solid #8f1f16;
box-shadow:0 5px 0 #8f1f16,0 8px 12px #0004;color:#fff;font-size:0}
.disparador:active{transform:translateY(4px);box-shadow:0 1px 0 #8f1f16}
.rotulo-disparo{position:absolute;left:74px;bottom:40px;font-family:'Courier New',monospace;font-size:11px;color:#7a6a52}
.marca{position:absolute;right:24px;bottom:52px;font-style:italic;font-size:19px;color:#5c4f3a}
.fenda{position:absolute;left:0;right:0;bottom:0;height:22px;background:#1c1c1c;
box-shadow:inset 0 4px 6px #000;border-top:3px solid #c9b48c}
.fenda::after{content:"";position:absolute;left:12%;right:12%;top:8px;height:5px;background:#000;border-radius:3px}
/* --- as fotos --- */
.fotos{display:flex;gap:34px;justify-content:center;flex-wrap:wrap;margin:38px 0 8px}
.foto{position:relative;background:#fffdf6;width:440px;max-width:94vw;padding:16px 16px 12px;
box-shadow:0 12px 24px #0003;border:1px solid #e3dccb}
.foto.antes{transform:rotate(-2deg)}.foto.depois{transform:rotate(1.6deg)}
.fita{position:absolute;top:-14px;left:50%;transform:translateX(-50%) rotate(-3deg);width:110px;height:26px;
background:#f0df9ecc;border-left:2px dashed #0002;border-right:2px dashed #0002}
.imagem{background:#20242a;min-height:252px;padding:14px 12px;overflow-x:auto;
box-shadow:inset 0 0 40px #0009}
.linha{display:block;font-family:'Courier New',monospace;font-size:13px;line-height:1.55;color:#cfd8dc;white-space:pre}
.linha.mais{background:#1e4d2e;color:#b9f0c9}.linha.menos{background:#5a1f1f;color:#f3c1c1;text-decoration:line-through}
.legenda{font-family:'Segoe Print','Comic Sans MS',cursive;font-size:19px;color:#31456b;
text-align:center;padding:12px 4px 4px;transform:rotate(-.6deg)}
.carimbo{position:absolute;right:14px;bottom:64px;transform:rotate(-11deg);border:3px solid #c62f24;
color:#c62f24;font-family:'Courier New',monospace;font-weight:bold;letter-spacing:2px;
padding:3px 10px;border-radius:4px;opacity:.85;background:#fff8}
.carimbo.aprovado{border-color:#2e7d4f;color:#2e7d4f}
.placar{text-align:center;font-family:'Courier New',monospace;font-size:15px;margin:14px 0 4px}
.placar b.mudou{color:#c62f24}.placar b.igual{color:#2e7d4f}
/* --- botões físicos --- */
.botoes{display:flex;gap:44px;justify-content:center;margin:16px 0 6px}
.botao-fisico{text-align:center;background:none;border:0;cursor:pointer;font-family:inherit}
.botao-fisico .tecla{display:block;width:74px;height:74px;border-radius:50%;margin:0 auto 6px;
font-size:30px;line-height:70px;color:#fff;border:3px solid #0003}
.botao-fisico:active .tecla{transform:translateY(4px)}
.aprovar .tecla{background:radial-gradient(circle at 36% 30%,#6fce8f,#2e7d4f 68%);box-shadow:0 6px 0 #1e5636,0 10px 14px #0004}
.aprovar:active .tecla{box-shadow:0 2px 0 #1e5636}
.rejeitar .tecla{background:radial-gradient(circle at 36% 30%,#ff9a8a,#c62f24 68%);box-shadow:0 6px 0 #8f1f16,0 10px 14px #0004}
.rejeitar:active .tecla{box-shadow:0 2px 0 #8f1f16}
.botao-fisico span{font-family:'Courier New',monospace;font-size:13px;letter-spacing:1px}
#estado{text-align:center;font-family:'Segoe Print','Comic Sans MS',cursive;font-size:18px;color:#31456b;min-height:26px}
/* --- rolo de filme com as saídas --- */
.rolo{margin:26px auto 0;background:#1c1c1c;border-radius:6px;padding:22px 18px;position:relative}
.rolo::before,.rolo::after{content:"";position:absolute;left:8px;right:8px;height:12px;
background:radial-gradient(circle,#e9dec9 4px,transparent 4.6px);background-size:30px 12px}
.rolo::before{top:4px}.rolo::after{bottom:4px}
.quadros{display:grid;grid-template-columns:1fr 1fr;gap:16px}
@media(max-width:760px){.quadros{grid-template-columns:1fr}}
.quadro label{display:block;color:#e8c832;font-family:'Courier New',monospace;font-size:12px;letter-spacing:2px;margin-bottom:6px}
.quadro textarea{width:100%;min-height:170px;background:#2a2a2a;color:#f0e6cf;border:1px solid #444;
font-family:'Courier New',monospace;font-size:13px;padding:10px;border-radius:3px}
.rodape{margin-top:30px;background:#8a6844 repeating-linear-gradient(90deg,#0000 0 118px,#0003 118px 120px);
color:#f7ecd4;text-align:center;padding:16px;font-size:13.5px}
code{font-family:'Courier New',monospace;background:#0003;padding:1px 6px;border-radius:3px}
</style></head><body>
<div class="mesa">
<h1>ARA 737 · Snapshot Testing</h1>
<p class="sub">mudanças inesperadas de saída detectadas na hora — tire a foto, compare, aprove ou rejeite</p>

<div class="camera" aria-label="câmera instantânea">
  <div class="faixa"></div><div class="visor"></div><div class="flash"></div>
  <div class="lente"></div>
  <button class="disparador" id="revelar" title="revelar (comparar)">revelar</button>
  <span class="rotulo-disparo">revelar ▸</span>
  <span class="marca">Snapshot 737</span>
  <div class="fenda"></div>
</div>

<div class="fotos">
  <figure class="foto antes"><div class="fita"></div>
    <div class="imagem" id="foto-antes">${linhasFoto(r.diff, "antes")}</div>
    <figcaption class="legenda">antes — ${esc(d.nome)} (guardado)</figcaption>
  </figure>
  <figure class="foto depois"><div class="fita"></div>
    <div class="imagem" id="foto-depois">${linhasFoto(r.diff, "depois")}</div>
    <div class="carimbo" id="carimbo">${r.veredito === "mudou" ? "MUDOU!" : "IGUAL"}</div>
    <figcaption class="legenda">depois — saída nova, ainda molhada</figcaption>
  </figure>
</div>

<p class="placar" id="placar">veredito <b class="${r.veredito}">${r.veredito.toUpperCase()}</b> ·
iguais ${c.iguais} · <span style="color:#2e7d4f">+${c.adicoes} adições</span> ·
<span style="color:#c62f24">−${c.remocoes} remoções</span> · ~${c.alteracoes} alterações</p>

<div class="botoes">
  <button class="botao-fisico aprovar" id="aprovar"><span class="tecla">✓</span><span>APROVAR<br>atualiza o guardado</span></button>
  <button class="botao-fisico rejeitar" id="rejeitar"><span class="tecla">✕</span><span>REJEITAR<br>mantém e marca pendência</span></button>
</div>
<p id="estado">foto revelada: ${c.alteracoes} alteração(ões) e ${c.adicoes} adição(ões) esperando decisão…</p>

<div class="rolo"><div class="quadros">
  <div class="quadro"><label for="antes">QUADRO 1 · SAÍDA GUARDADA (ANTES)</label>
  <textarea id="antes">${esc(JSON.stringify(d.antes, null, 2))}</textarea></div>
  <div class="quadro"><label for="depois">QUADRO 2 · SAÍDA NOVA (DEPOIS)</label>
  <textarea id="depois">${esc(JSON.stringify(d.depois, null, 2))}</textarea></div>
</div></div>
</div>
<footer class="rodape">Local e privado: roda só em <code>127.0.0.1:7370</code>, sem rede externa.
API: <code>GET /api/health</code> · <code>GET /api/demo</code> · <code>POST /api/comparar</code> ·
<code>POST /api/aprovar</code> · <code>POST /api/rejeitar</code></footer>
<script>
var NOME = ${JSON.stringify(d.nome)};
function ler(id){ var t=document.getElementById(id).value; try{return JSON.parse(t);}catch(e){return t;} }
function desenhar(diff){
  function lado(antes){ return diff.filter(function(d){return antes?d.tipo!=="adicao":d.tipo!=="remocao";})
    .map(function(d){ var cls=d.tipo==="igual"?"ok":d.tipo==="adicao"?"mais":"menos";
      var sinal=d.tipo==="adicao"?"+ ":d.tipo==="remocao"?"\\u2212 ":"  ";
      var s=document.createElement("span"); s.className="linha "+cls; s.textContent=sinal+d.linha; return s.outerHTML;}).join(""); }
  document.getElementById("foto-antes").innerHTML=lado(true);
  document.getElementById("foto-depois").innerHTML=lado(false);
}
function mostrar(r){
  desenhar(r.diff); var c=r.contagens;
  document.getElementById("placar").innerHTML='veredito <b class="'+r.veredito+'">'+r.veredito.toUpperCase()+
    '</b> · iguais '+c.iguais+' · +'+c.adicoes+' adições · \\u2212'+c.remocoes+' remoções · ~'+c.alteracoes+' alterações';
  var car=document.getElementById("carimbo");
  car.textContent=r.veredito==="mudou"?"MUDOU!":"IGUAL";
  car.className="carimbo"+(r.veredito==="igual"?" aprovado":"");
}
function post(rota,corpo){ return fetch(rota,{method:"POST",headers:{"Content-Type":"application/json"},
  body:JSON.stringify(corpo)}).then(function(x){return x.json();}); }
document.getElementById("revelar").addEventListener("click",function(){
  post("/api/comparar",{nome:NOME,antes:ler("antes"),depois:ler("depois")}).then(function(r){
    mostrar(r); document.getElementById("estado").textContent=
      r.veredito==="igual"?"revelou igualzinha, sem surpresa.":"revelou diferente! aprove ou rejeite nos botões.";
  });
});
document.getElementById("aprovar").addEventListener("click",function(){
  post("/api/aprovar",{nome:NOME,depois:ler("depois")}).then(function(r){
    document.getElementById("antes").value=document.getElementById("depois").value;
    var car=document.getElementById("carimbo"); car.textContent="APROVADO"; car.className="carimbo aprovado";
    document.getElementById("estado").textContent="aprovado! a foto nova virou o snapshot guardado ("+r.estado+").";
  });
});
document.getElementById("rejeitar").addEventListener("click",function(){
  post("/api/rejeitar",{nome:NOME}).then(function(r){
    var car=document.getElementById("carimbo"); car.textContent="PENDENTE"; car.className="carimbo";
    document.getElementById("estado").textContent="rejeitado: guardado mantido, pendência marcada ("+r.estado+").";
  });
});
</script></body></html>`;
}
