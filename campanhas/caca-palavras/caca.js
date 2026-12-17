/* Caça-palavras LGPD. Grade gerada com semente fixa (data/palavras.json), direções H, V e diagonal.
   Seleção: clicar/tocar/Enter na primeira e na última letra; mouse também arrasta. */
const E = (t, p = {}, ...k) => { const n = document.createElement(t); Object.assign(n, p); k.forEach(x => n.append(x)); return n; };
const DIRS = [[0, 1], [1, 0], [1, 1]]; // direita, baixo, diagonal descendo

function rng(seed) { // xmur3 + mulberry32: mesma semente, mesma sequência
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  let a = h >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

function gerar(chaves, n, semente) {
  const rand = rng(semente);
  for (let tent = 0; tent < 200; tent++) {
    const g = Array.from({ length: n }, () => Array(n).fill(""));
    const pos = {};
    let ok = true;
    for (const w of [...chaves].sort((a, b) => b.length - a.length)) {
      let colocada = false;
      for (let t = 0; t < 400 && !colocada; t++) {
        const [dr, dc] = DIRS[Math.floor(rand() * DIRS.length)];
        const r = Math.floor(rand() * n), c = Math.floor(rand() * n);
        const r2 = r + dr * (w.length - 1), c2 = c + dc * (w.length - 1);
        if (r2 >= n || c2 >= n) continue;
        let cabe = true;
        for (let i = 0; i < w.length; i++) { const x = g[r + dr * i][c + dc * i]; if (x && x !== w[i]) { cabe = false; break; } }
        if (!cabe) continue;
        for (let i = 0; i < w.length; i++) g[r + dr * i][c + dc * i] = w[i];
        pos[w] = { r, c, dr, dc }; colocada = true;
      }
      if (!colocada) { ok = false; break; }
    }
    if (!ok) continue;
    const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!g[r][c]) g[r][c] = A[Math.floor(rand() * 26)];
    return { g, pos };
  }
  throw new Error("grade impossível");
}

async function main() {
  const raiz = document.getElementById("caca");
  const d = await fetch("../../data/palavras.json").then(r => { if (!r.ok) throw 0; return r.json(); });
  const n = d.tamanho_grade, { g, pos } = gerar(d.palavras.map(p => p.chave), n, d.semente);
  const achadas = new Set();
  let inicio = null, foco = [0, 0], suprime = false;
  const cel = (r, c) => cels[r * n + c];

  const grade = E("div", { className: "cg", role: "grid", ariaLabel: "Grade de letras " + n + " por " + n });
  grade.style.setProperty("--n", n);
  const cels = [];
  for (let r = 0; r < n; r++) {
    const linha = E("div", { role: "row" }); linha.style.display = "contents";
    for (let c = 0; c < n; c++) {
      const b = E("button", { type: "button", className: "cel", textContent: g[r][c], role: "gridcell", tabIndex: r === 0 && c === 0 ? 0 : -1 });
      b.dataset.r = r; b.dataset.c = c; b.ariaLabel = "Letra " + g[r][c] + ", linha " + (r + 1) + ", coluna " + (c + 1);
      cels.push(b); linha.append(b);
    }
    grade.append(linha);
  }
  const status = E("p", { className: "status-caca", role: "status" });
  const lista = E("ul", { className: "lista-pal" });
  const itens = {};
  d.palavras.forEach(p => {
    const li = E("li", {}, E("span", { className: "nome", textContent: p.exibicao }), E("span", { className: "def", hidden: true, textContent: p.definicao }));
    itens[p.chave] = li; lista.append(li);
  });
  const vit = E("div", { className: "vitoria", hidden: true, tabIndex: -1 }, E("strong", { textContent: "Parabéns! Você encontrou os " + d.palavras.length + " termos." }),
    E("p", { textContent: "Agora é só aplicar no dia a dia. Quer mais? Jogue o Expresso LGPD." }), E("a", { className: "btn prim", href: "../expresso-lgpd/index.html", textContent: "Jogar o Expresso LGPD" }));
  const reiniciaBt = E("button", { className: "btn", type: "button", textContent: "Cancelar seleção", onclick: () => limpar("Seleção cancelada.") });

  raiz.replaceChildren(
    E("div", {}, E("div", { className: "grade-rolagem", tabIndex: -1 }, grade),
      E("p", { className: "nota", textContent: "Toque ou pressione Enter na primeira letra e depois na última. Com o mouse, também dá para arrastar. Setas movem entre as letras." })),
    E("div", {}, E("h2", { textContent: "Palavras" }), E("p", { className: "nota num", id: "cont" }), lista, status, E("div", { className: "acoes" }, reiniciaBt), vit));
  const cont = document.getElementById("cont");
  const atualizaCont = () => cont.textContent = "Encontradas: " + achadas.size + " de " + d.palavras.length;
  atualizaCont();

  function limpar(msg) { if (inicio) cel(...inicio).classList.remove("inicio"); inicio = null; if (msg) status.textContent = msg; }
  function tentar(a, b) {
    const dr = b[0] - a[0], dc = b[1] - a[1], len = Math.max(Math.abs(dr), Math.abs(dc)) + 1;
    const sr = Math.sign(dr), sc = Math.sign(dc);
    if (len < 2 || !(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return limpar("Essas letras não formam uma linha reta. Tente de novo.");
    const idx = []; let txt = "";
    for (let i = 0; i < len; i++) { const r = a[0] + sr * i, c = a[1] + sc * i; idx.push([r, c]); txt += g[r][c]; }
    const rev = [...txt].reverse().join("");
    const p = d.palavras.find(x => !achadas.has(x.chave) && (x.chave === txt || x.chave === rev));
    limpar();
    if (!p) return void (status.textContent = "Não é um dos termos da lista. Tente de novo.");
    achadas.add(p.chave); idx.forEach(([r, c]) => cel(r, c).classList.add("achada"));
    itens[p.chave].classList.add("achada"); itens[p.chave].querySelector(".def").hidden = false;
    status.textContent = "Achou: " + p.exibicao + ". " + p.definicao; atualizaCont();
    if (achadas.size === d.palavras.length) { vit.hidden = false; status.textContent += " Você encontrou todos os termos!"; vit.focus(); }
  }
  function escolher(r, c) {
    foco = [r, c];
    if (!inicio) { inicio = [r, c]; cel(r, c).classList.add("inicio"); status.textContent = "Primeira letra marcada: " + g[r][c] + ". Escolha a última letra."; return; }
    if (inicio[0] === r && inicio[1] === c) return limpar("Seleção cancelada.");
    tentar(inicio, [r, c]);
  }
  grade.addEventListener("click", e => { const b = e.target.closest(".cel"); if (!b) return; if (suprime) { suprime = false; return; } escolher(+b.dataset.r, +b.dataset.c); });
  let arrasto = null;
  grade.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; const b = e.target.closest(".cel"); if (b) arrasto = [+b.dataset.r, +b.dataset.c]; });
  document.addEventListener("pointerup", e => {
    if (!arrasto) return; const a = arrasto; arrasto = null;
    const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".cel");
    if (!b || (+b.dataset.r === a[0] && +b.dataset.c === a[1])) return;
    suprime = true; setTimeout(() => suprime = false, 0);
    if (inicio) limpar(); tentar(a, [+b.dataset.r, +b.dataset.c]);
  });
  grade.addEventListener("keydown", e => {
    const mv = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
    if (e.key === "Escape") return limpar("Seleção cancelada.");
    if (!mv) return; e.preventDefault();
    const r = Math.min(n - 1, Math.max(0, foco[0] + mv[0])), c = Math.min(n - 1, Math.max(0, foco[1] + mv[1]));
    cel(...foco).tabIndex = -1; foco = [r, c]; cel(r, c).tabIndex = 0; cel(r, c).focus();
  });
  grade.addEventListener("focusin", e => { const b = e.target.closest(".cel"); if (b) { cel(...foco).tabIndex = -1; foco = [+b.dataset.r, +b.dataset.c]; b.tabIndex = 0; } });
}
main().catch(() => { document.getElementById("caca").replaceChildren(E("p", { className: "aviso", textContent: "Não foi possível carregar o caça-palavras. Recarregue a página." })); });
