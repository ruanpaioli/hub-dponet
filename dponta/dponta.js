/* Lê ../data/edicoes.json (caminho relativo, sem dependência externa) e monta índice ou edição. */
const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); Object.assign(n, props); kids.forEach(k => n.append(k)); return n; };
const mesExt = m => { const [a, mm] = m.split("-"); return new Date(a, mm - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" }); };

async function indice(raiz) {
  const alvo = document.getElementById("lista");
  try {
    const d = await fetch(raiz + "data/edicoes.json").then(r => { if (!r.ok) throw 0; return r.json(); });
    const eds = [...d.edicoes].sort((a, b) => b.mes.localeCompare(a.mes));
    eds.forEach(e => {
      const a = el("a", { className: "card", href: raiz + e.caminho }, el("h2", { textContent: e.titulo }),
        el("time", { dateTime: e.mes, textContent: mesExt(e.mes) }), el("p", { textContent: e.resumo }));
      alvo.append(el("li", {}, a));
    });
  } catch { alvo.replaceWith(el("p", { className: "aviso", textContent: "Não foi possível carregar as edições. Recarregue a página." })); }
}

async function edicao(raiz, id) {
  const main = document.getElementById("edicao");
  try {
    const d = await fetch(raiz + "data/edicoes.json").then(r => { if (!r.ok) throw 0; return r.json(); });
    const e = d.edicoes.find(x => x.id === id);
    const secs = [...e.secoes].sort((a, b) => a.ordem - b.ordem);
    const capa = secs.find(s => s.nome === "Capa"), sum = secs.find(s => s.nome === "Sumário");
    const corpo = secs.filter(s => s !== capa && s !== sum);
    document.title = e.titulo + " · Hub DPOnet";
    main.append(el("div", { className: "edicao-capa" }, el("h1", { textContent: e.titulo }), el("p", { textContent: capa ? capa.textos[0] : e.resumo })));
    if (sum) {
      const ol = el("ol"); corpo.forEach(s => ol.append(el("li", {}, el("a", { href: "#s" + s.ordem, textContent: s.titulo }))));
      main.append(el("nav", { className: "sumario", ariaLabel: "Sumário" }, el("h2", { textContent: "Sumário" }), ol));
    }
    corpo.forEach(s => {
      const sec = el("section", { className: "secao", id: "s" + s.ordem }, el("h2", { textContent: s.titulo }));
      s.textos.forEach(t => sec.append(el("p", { textContent: t })));
      if (s.link) sec.append(el("a", { className: "btn-jogo", href: s.link, textContent: s.botao || "Abrir" }));
      main.append(sec);
    });
  } catch { main.append(el("p", { className: "aviso", textContent: "Não foi possível carregar a edição. Recarregue a página." })); }
}
