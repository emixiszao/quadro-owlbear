export const BASE = "https://emixiszao.github.io/quadro-owlbear/";
export const PD = "com.quadro.ordem/d/";      // um item de metadata por documento
export const PC = "com.quadro.ordem/c/";      // um item de metadata por linha de tricô
export const PM = "com.quadro.ordem/m/";      // um item de metadata por traço de marca-texto
export const CH_MOV = "com.quadro.ordem/mov";
export const MODAL_ID = "com.quadro.ordem/quadro";
export const STAGE_W = 1600, STAGE_H = 900, PIN_OFF = 16;

export const PE = "com.quadro.ordem/estilo";  // aparência escolhida pelo mestre: { q: quadro, b: borda }
export const PREFIXO = "com.quadro.ordem/";
export const LIMITE = 15500;

export const novoId = () => Math.random().toString(36).slice(2, 8);
export const tamanho = o => new Blob([JSON.stringify(o)]).size;
export const arred = (n, c = 1) => Math.round(n * 10 ** c) / 10 ** c;
export const kb = n => (n / 1024).toFixed(1).replace(".", ",");
/* Só o que é DESTE quadro. A sala guarda dados de outras extensões também, e eles não podem contar como "quadro cheio". */
export const propriosDoQuadro = o => Object.fromEntries(Object.entries(o || {}).filter(([k]) => k.startsWith(PREFIXO)));

/* Lê documentos e linhas da metadata da sala (inclui "lápides" com del:1). */
export function lerQuadro(meta) {
  const docs = [], cords = [], marks = [];
  for (const k of Object.keys(meta || {})) {
    const v = meta[k];
    if (!v || typeof v !== "object" || !v.id) continue;
    if (k.startsWith(PD)) docs.push(v);
    else if (k.startsWith(PC)) cords.push(v);
    else if (k.startsWith(PM)) marks.push(v);
  }
  return { docs, cords, marks };
}

/* Reaproveita o id de um item apagado (lápide) para a metadata não crescer. */
export function idLivre(lista) {
  const l = lista.find(v => v.del);
  return l ? l.id : novoId();
}

export const PIN_CORES = [["#e8453c", "#9c1f19"], ["#3b82f6", "#1d4ea8"], ["#f2c230", "#a5800c"], ["#3fae6a", "#1f6e40"]];
export function pinSVG(i) {
  const [c1, c2] = PIN_CORES[(i || 0) % PIN_CORES.length];
  return `<svg viewBox="0 0 24 24" width="24" height="24">
    <ellipse cx="14" cy="15" rx="8" ry="6" fill="rgba(0,0,0,.35)"/>
    <defs><radialGradient id="g${i}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
    <circle cx="12" cy="11" r="8" fill="url(#g${i})"/>
    <ellipse cx="9" cy="8" rx="2.6" ry="1.7" fill="rgba(255,255,255,.65)" transform="rotate(-30 9 8)"/>
  </svg>`;
}

export const MARCA_CORES = ["#ffe933", "#7be07a", "#ff8fc2", "#6fc3ff"];

/* ---------- aparência: cor do quadro e borda (escolhidas pelo mestre) ---------- */
// tex = textura de madeira: base + cor das manchas escuras (a, b) e dos riscos claros (c). Sem tex = cor lisa.
export const QUADROS = {
  madeira:  { nome: "Madeira (atual)",  cor: "#b88a5b", vinheta: .5,  tex: { base: "#b88a5b", a: [.30, .17, .07], b: [.22, .13, .05], c: [.95, .82, .60] } },
  verde:    { nome: "Madeira verde (quadro negro)", cor: "#2b4a3b", vinheta: .55, tex: { base: "#2b4a3b", a: [.04, .10, .07], b: [.03, .09, .06], c: [.80, .88, .82] } },
  escura:   { nome: "Madeira escura",   cor: "#4a2f1c", vinheta: .55, tex: { base: "#4a2f1c", a: [.12, .07, .03], b: [.10, .06, .03], c: [.70, .55, .40] } },
  clara:    { nome: "Madeira clara",    cor: "#d9b98a", vinheta: .4,  tex: { base: "#d9b98a", a: [.45, .30, .15], b: [.35, .24, .12], c: [1.0, .92, .75] } },
  vermelha: { nome: "Madeira vermelha", cor: "#8e3a2c", vinheta: .5,  tex: { base: "#8e3a2c", a: [.25, .07, .05], b: [.20, .05, .04], c: [.95, .60, .50] } },
  azul:     { nome: "Madeira azul",     cor: "#3b5877", vinheta: .5,  tex: { base: "#3b5877", a: [.08, .14, .22], b: [.06, .11, .18], c: [.70, .82, .95] } },
  preto:    { nome: "Preto",            cor: "#101012", vinheta: .4 },
  branco:   { nome: "Branco",           cor: "#f2f0ea", vinheta: .18 }
};
export const BORDAS = {
  madeira: { nome: "Madeira (atual)", c1: "#5b3a22", c2: "#3a2414" },
  escura:  { nome: "Madeira escura",  c1: "#33200f", c2: "#1a0f06" },
  clara:   { nome: "Madeira clara",   c1: "#c79a62", c2: "#8c6235" },
  preto:   { nome: "Preto",           c1: "#161616", c2: "#000000" }
};
const mat = (c, alfa, desl) => `0 0 0 0 ${c[0]}  0 0 0 0 ${c[1]}  0 0 0 0 ${c[2]}  0 0 0 ${alfa} ${desl}`;
function texturaSVG(t) {
  const f = (id, freq, oit, seed, cor, alfa, desl) => `<filter id='${id}' x='0' y='0' width='1' height='1'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='${oit}' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='${mat(cor, alfa, desl)}'/></filter>`;
  return `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'>${f("a", .7, 3, 7, t.a, 2.6, -.95)}${f("b", .02, 3, 3, t.b, 1.4, -.45)}${f("c", 1.6, 2, 11, t.c, 2.4, -1.35)}<rect width='100%' height='100%' fill='${t.base}'/><rect width='100%' height='100%' filter='url(#b)'/><rect width='100%' height='100%' filter='url(#a)'/><rect width='100%' height='100%' filter='url(#c)'/></svg>`;
}
const _fundos = new Map();
export function fundoQuadro(id) {
  const q = QUADROS[id] || QUADROS.madeira, chave = QUADROS[id] ? id : "madeira";
  if (!_fundos.has(chave)) {
    const grad = `radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,${q.vinheta}) 100%)`;
    _fundos.set(chave, q.tex ? `${grad}, url("data:image/svg+xml;utf8,${encodeURIComponent(texturaSVG(q.tex))}"), ${q.cor}` : `${grad}, ${q.cor}`);
  }
  return _fundos.get(chave);
}
