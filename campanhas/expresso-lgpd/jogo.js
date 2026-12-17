/* Expresso LGPD. Carrega o JSON do mês corrente (fallback: o mais recente disponível).
   Progresso em localStorage, com chave por mês: o jogo recomeça sozinho a cada mês. */
const RAIZ = "../../data/", VAGOES = 3;
const raiz = document.getElementById("jogo");
const E = (t, p = {}, ...k) => { const n = document.createElement(t); Object.assign(n, p); k.forEach(x => n.append(x)); return n; };
const ym = (a, m) => { const d = new Date(a, m, 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };

async function acharMes() {
  const hoje = new Date(), a = hoje.getFullYear(), m = hoje.getMonth();
  const ordem = [0];
  for (let i = 1; i <= 12; i++) ordem.push(-i);
  for (let i = 1; i <= 6; i++) ordem.push(i);
  for (const d of ordem) {
    try {
      const r = await fetch(RAIZ + "expresso-lgpd-" + ym(a, m + d) + ".json");
      if (r.ok) return await r.json();
    } catch { /* tenta o próximo */ }
  }
  throw new Error("sem dados");
}

const chave = mes => "hub-dponet:expresso-lgpd:" + mes;
function carregar(mes) {
  try { const s = JSON.parse(localStorage.getItem(chave(mes))); if (s && Array.isArray(s.resp)) return s; } catch {}
  return { iniciado: false, resp: [], pos: 0 };
}
function salvar(mes, s) { try { localStorage.setItem(chave(mes), JSON.stringify(s)); } catch {} }

function iniciar(dados) {
  const P = dados.perguntas, N = P.length;
  let s = carregar(dados.mes);
  if (s.resp.length > N || s.pos > N) s = { iniciado: false, resp: [], pos: 0 };
  const acertos = () => s.resp.filter((r, i) => r === P[i].resposta).length;
  const vagoes = () => VAGOES - (s.resp.length - acertos());
  const fim = () => vagoes() <= 0 || (s.pos >= N);

  function tela(filhos, foco) {
    raiz.replaceChildren(...filhos);
    const h = raiz.querySelector("h1,h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: false }); }
  }
  const meta = () => E("div", { className: "meta" },
    E("span", { className: "num", textContent: "Pergunta " + Math.min(s.pos + 1, N) + " de " + N }),
    E("span", { className: "num", textContent: "Vagões: " + vagoes() + " de " + VAGOES }),
    E("span", { className: "num", textContent: "Acertos: " + acertos() }));

  function inicio() {
    const continua = s.iniciado && s.resp.length > 0;
    tela([E("h1", { textContent: dados.titulo }), E("p", { textContent: dados.instrucoes }),
      E("p", { className: "nota", textContent: "Você começa com " + VAGOES + " vagões. Cada erro tira um. Perdeu os " + VAGOES + ", fim da viagem. O progresso fica salvo neste navegador e recomeça todo mês." }),
      E("div", { className: "acoes" }, E("button", { className: "btn prim", type: "button", textContent: continua ? "Continuar a viagem" : "Começar", onclick: () => { s.iniciado = true; salvar(dados.mes, s); rota(); } }),
        ...(continua ? [E("button", { className: "btn", type: "button", textContent: "Recomeçar", onclick: reiniciar })] : []))]);
  }
  function reiniciar() { s = { iniciado: true, resp: [], pos: 0 }; salvar(dados.mes, s); rota(); }

  function pergunta() {
    const q = P[s.pos];
    const resp_ = v => { s.resp.push(v); salvar(dados.mes, s); rota(); };
    tela([E("h2", { textContent: "Afirmação " + (s.pos + 1) }), meta(), E("p", { className: "afirmacao", textContent: q.afirmacao }),
      E("div", { className: "respostas" },
        E("button", { className: "btn", type: "button", textContent: "Verdadeiro", onclick: () => resp_(true) }),
        E("button", { className: "btn", type: "button", textContent: "Falso", onclick: () => resp_(false) }))]);
  }
  function feedback() {
    const q = P[s.pos], v = s.resp[s.pos], ok = v === q.resposta, ultima = s.pos + 1 >= N || vagoes() <= 0;
    tela([E("h2", { textContent: ok ? "Certo!" : "Errou: perdeu um vagão" }), meta(),
      E("div", { className: "fb " + (ok ? "ok" : "erro") },
        E("p", { textContent: "A afirmação é " + (q.resposta ? "verdadeira" : "falsa") + ". " + q.explicacao }),
        E("p", { className: "base", textContent: q.base })),
      E("button", { className: "btn prim", type: "button", textContent: ultima ? "Ver resultado" : "Próxima", onclick: () => { s.pos++; salvar(dados.mes, s); rota(); } })]);
  }
  function resultado() {
    const a = acertos(), v = Math.max(vagoes(), 0), chegou = v > 0;
    const texto = dados.titulo + "\n" + (chegou ? "Cheguei ao fim da viagem!" : "Fim da viagem.") + "\nAcertos: " + a + " de " + N + "\nVagões restantes: " + v + " de " + VAGOES + "\nJogue também: " + location.href.replace(/[?#].*$/, "");
    const ta = E("textarea", { className: "copia", readOnly: true, value: texto, ariaLabel: "Resultado para copiar" });
    const st = E("p", { className: "nota", role: "status" });
    const copiar = async () => {
      try { await navigator.clipboard.writeText(texto); st.textContent = "Resultado copiado."; }
      catch { ta.select(); st.textContent = "Selecione e copie o texto acima (Ctrl+C)."; }
    };
    tela([E("img", { className: "logo-claro", src: "../../assets/img/dponet-logo-azul.png", alt: "DPOnet" }),
      E("h2", { textContent: chegou ? "Fim da viagem: você chegou!" : "Fim da viagem: acabaram os vagões" }),
      E("p", { textContent: "Você acertou " + a + " de " + N + " e terminou com " + v + " " + (v === 1 ? "vagão" : "vagões") + "." }), ta,
      E("div", { className: "acoes" }, E("button", { className: "btn prim", type: "button", textContent: "Copiar resultado", onclick: copiar }),
        E("button", { className: "btn", type: "button", textContent: "Jogar de novo", onclick: reiniciar }),
        E("a", { className: "btn", href: "../caca-palavras/index.html", textContent: "Ir ao caça-palavras" })), st]);
  }
  function rota() {
    if (!s.iniciado) return inicio();
    if (s.resp.length > s.pos) return feedback();
    if (fim()) return resultado();
    return pergunta();
  }
  rota();
}
acharMes().then(iniciar).catch(() => {
  raiz.replaceChildren(E("h1", { textContent: "Expresso LGPD" }), E("p", { className: "aviso", textContent: "Não encontramos as perguntas deste mês. Volte em breve ou recarregue a página." }));
});
