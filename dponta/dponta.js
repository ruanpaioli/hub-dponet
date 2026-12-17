/* Lê ../data/edicoes.json (caminho relativo, sem dependência externa) e monta índice ou edição. */
const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); Object.assign(n, props); kids.forEach(k => n.append(k)); return n; };
const mesExt = m => { const [a, mm] = m.split("-"); return new Date(a, mm - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" }); };

async function indice(raiz) {
  const alvo = document.getElementById("lista"), dest = document.getElementById("destaque");
  try {
    const d = await fetch(raiz + "data/edicoes.json").then(r => { if (!r.ok) throw 0; return r.json(); });
    const eds = [...d.edicoes].sort((a, b) => b.mes.localeCompare(a.mes));
    const card = (e, largo) => {
      const img = el("img", { src: raiz + e.capa, alt: e.capaAlt || ("Capa da edição " + e.titulo), width: 640, height: 260 });
      const corpo = el("div", { className: "cartao-corpo" }, el("h2", { textContent: e.titulo }),
        el("time", { dateTime: e.mes, textContent: mesExt(e.mes) }), el("p", { textContent: e.resumo }),
        el("span", { className: "cta", textContent: "Ler a edição" }));
      return el("a", { className: "cartao" + (largo ? " cartao-largo" : ""), href: raiz + e.caminho }, el("div", { className: "cartao-img contem" }, img), corpo);
    };
    dest.append(card(eds[0], true));
    const resto = eds.slice(1);
    if (resto.length) { document.getElementById("anteriores").hidden = false; resto.forEach(e => alvo.append(el("li", {}, card(e)))); }
  } catch { dest.replaceWith(el("p", { className: "aviso", textContent: "Não foi possível carregar as edições. Recarregue a página." })); }
}

async function edicao(raiz, id) {
  const main = document.getElementById("edicao");
  try {
    const d = await fetch(raiz + "data/edicoes.json").then(r => { if (!r.ok) throw 0; return r.json(); });
    const e = d.edicoes.find(x => x.id === id);
    const secs = [...e.secoes].sort((a, b) => a.ordem - b.ordem);
    const corpo = secs.filter(s => s.nome !== "Capa" && s.nome !== "Sumário");
    document.title = e.titulo + " · Hub DPOnet";
    document.getElementById("ed-titulo").textContent = e.titulo;
    document.getElementById("ed-resumo").textContent = e.resumo;
    const col = el("div", { className: "newsletter" });
    e.imagens.forEach(i => col.append(el("img", { src: raiz + i.arquivo, alt: i.alt, width: 640, loading: "lazy" })));
    col.firstChild.loading = "eager";
    main.append(col);
    const jogo = corpo.find(s => s.link);
    if (jogo) main.append(el("div", { className: "acao-ed" }, el("a", { className: "btn-jogo", href: jogo.link, textContent: jogo.botao || "Abrir" })));
    const apoio = el("section", { className: "apoio", ariaLabel: "A edição em texto" }, el("h2", { textContent: "A edição em texto" }),
      el("p", { textContent: "Os mesmos conteúdos das imagens, para ler, copiar e ouvir com leitor de tela." }));
    corpo.forEach(s => {
      const m = el("div", { className: "miolo" }); s.textos.forEach(t => m.append(el("p", { textContent: t })));
      if (s.link) m.append(el("a", { className: "btn-jogo", href: s.link, textContent: s.botao || "Abrir" }));
      apoio.append(el("details", {}, el("summary", { textContent: s.titulo }), m));
    });
    main.append(apoio);
  } catch { main.append(el("p", { className: "aviso", textContent: "Não foi possível carregar a edição. Recarregue a página." })); }
}
