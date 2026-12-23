// Interface do ConheceDOR. O motor (motor.js) decide as regras; aqui só se mostra e se pergunta.
// Tudo acontece no #painel, ao lado do tabuleiro: nada cobre o caminho.
{
const $ = s => document.querySelector(s), painel = $("#painel");
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
const espera = ms => new Promise(r => setTimeout(r, calmo ? Math.min(ms, 300) : ms));
const estreita = () => innerWidth <= 600;
const CORES_PINO = ["#7b3fe4", "#ff5a9e", "#00a99d", "#ffc933"];
const ESCURO = {azul:1, branca:1, laranja:1, x:1};
const pinoSVG = c => `<svg viewBox="0 0 40 62" aria-hidden="true"><path d="M20 3a12 12 0 0 1 7.500 21.400C28.500 34 37 42 37 51c0 5.500-8 8-17 8S3 56.500 3 51c0-9 8.500-17 9.500-26.600A12 12 0 0 1 20 3Z" fill="${c}" stroke="#fff" stroke-width="4"/><path d="M27.500 24.400C28.500 34 37 42 37 51c0 5.500-8 8-17 8 9-8 10-20 4-33z" fill="#1b2230" opacity=".16"/><circle cx="16" cy="11" r="3.500" fill="#fff" opacity=".75"/></svg>`;
const ic = (n, cl = "") => `<svg class="ic ${cl}" viewBox="0 0 24 24" aria-hidden="true">${ICONES[n]}</svg>`;
const tom = c => `--c:var(--${c},#fff);--t:${ESCURO[c] ? "#1b2230" : "#fff"}`;
const selo = c => `<span class="selo c-${c}" style="${tom(c)}">${ic(c)}</span>`;
const guardar = (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); } catch {} };
const ler = k => { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } };

// Mude aqui a cada atualização. 1.0 fica para quando o PED validar o conteúdo.
const VERSAO = "0.9.2, em teste";
const AVISO = "É importante saber mais sobre a sua dor. Mas, se você estiver jogando sozinho, não deixe de procurar orientação de um profissional de saúde.";
let E = null, prof = false, som = true, perto = false, codigo = 0, foco = 0;

/* ---------- som e voz ---------- */
let audio;
function toca(notas) {
  if (!som) return;
  try {
    audio ||= new AudioContext(); audio.resume();
    for (const [f, t, d] of notas) {
      const o = audio.createOscillator(), g = audio.createGain(), q = audio.currentTime + t;
      o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(.13, q); g.gain.exponentialRampToValueAtTime(.001, q + d);
      o.connect(g).connect(audio.destination); o.start(q); o.stop(q + d);
    }
  } catch {}
}
const SONS = {passo:[[440,0,.08]], dado:[[200,0,.05],[260,.13,.05],[220,.27,.05],[330,.45,.1]], bom:[[523,0,.18],[659,.1,.18],[784,.2,.35]],
  pensa:[[392,0,.2],[349,.16,.3]], bonus:[[587,0,.14],[740,.1,.14],[988,.22,.4]], escada:[[392,0,.12],[494,.15,.12],[587,.3,.12],[784,.45,.35]], chegou:[[523,0,.25],[659,.15,.25],[784,.3,.25],[1047,.45,.8]]};
const calar = () => { try { speechSynthesis.cancel(); } catch {} };
function falar(t) { calar(); try { const u = new SpeechSynthesisUtterance(t); u.lang = "pt-BR"; u.rate = .92; speechSynthesis.speak(u); } catch {} }

/* ---------- tabuleiro ---------- */
const px = i => (CASAS[i][1] - VISTA.x) / VISTA.w * 100, py = i => (CASAS[i][2] - VISTA.y) / VISTA.h * 100;
function porPinos() {
  E.pinos.forEach((p, i) => {
    const j = E.pinos.filter(o => o.pos === p.pos), k = j.indexOf(p), n = j.length, el = $("#pino" + i);
    el.style.left = px(p.pos) + (n > 1 ? (k - (n - 1) / 2) * 2 : 0) + "%";
    el.style.top = py(p.pos) + (n > 2 ? (k % 2 ? 1.4 : -1.4) : 0) + "%"; el.style.zIndex = 10 + k;
  });
}
function camera(pos = foco) {
  foco = pos; if (!estreita()) perto = false;
  const pal = $("#palco"); pal.classList.toggle("perto", perto);
  const W = pal.clientWidth, H = pal.clientHeight, z = perto ? 2.2 : 1, w = W * z, h = W * VISTA.h / VISTA.w * z;
  const prende = (a, v, t) => t <= v + 1 ? (v - t) / 2 : Math.max(v - t, Math.min(0, v / 2 - a));
  $("#tab").style.transform = `translate(${prende(px(pos) / 100 * w, W, w)}px,${prende(py(pos) / 100 * h, H, h)}px) scale(${z})`;
  $("#b-zoom").hidden = !E || !estreita(); $("#b-zoom").textContent = perto ? "Ver tudo" : "Aproximar";
}
function anel(pos) {
  document.querySelectorAll("#legenda li").forEach(l => l.classList.toggle("aqui", pos !== null && l.dataset.c === CASAS[pos][0])); $("#anel").hidden = pos === null; if (pos !== null) { $("#anel").style.left = px(pos) + "%"; $("#anel").style.top = py(pos) + "%"; } }

/* ---------- dado ---------- */
const PONTOS = {1:[5], 2:[1,9], 3:[1,5,9], 4:[1,3,7,9], 5:[1,3,5,7,9], 6:[1,3,4,6,7,9]};
const GIRO = {1:[0,0], 2:[0,-90], 3:[-90,0], 4:[90,0], 5:[0,90], 6:[0,180]};
const LADO = {1:"", 2:"rotateY(90deg)", 3:"rotateX(90deg)", 4:"rotateX(-90deg)", 5:"rotateY(-90deg)", 6:"rotateY(180deg)"};
let voltas = 0;
async function giraDado(n) {
  const a = $("#cubo-area"), c = $("#cubo"); a.hidden = false;
  c.innerHTML = [1,2,3,4,5,6].map(k => `<div class="face" style="transform:${LADO[k]} translateZ(${a.clientWidth / 2}px)">${PONTOS[k].map(q => `<i style="grid-area:${Math.ceil(q / 3)}/${(q - 1) % 3 + 1}"></i>`).join("")}</div>`).join("");
  void c.offsetWidth; voltas++; toca(SONS.dado);
  c.style.transform = `rotateX(-12deg) rotateY(14deg) rotateX(${GIRO[n][0] + 360 * voltas}deg) rotateY(${GIRO[n][1] + 360 * voltas}deg)`;
  await espera(1450); a.hidden = true;
}

/* ---------- painel ---------- */
function mostra(html, focar = true) {
  calar(); painel.innerHTML = html; painel.scrollTop = 0;
  if (focar) { const h = painel.querySelector("h2,.frase"); if (h) { h.tabIndex = -1; h.focus({preventScroll:true}); } }
  // em telas baixas, garante que o conteúdo novo apareça sem esconder o tabuleiro todo
  if (E && innerWidth <= 1000) scrollTo({top: Math.max(0, Math.min(painel.offsetTop + painel.offsetHeight + 16 - innerHeight, $("#palco").offsetTop + $("#palco").offsetHeight * .45)), behavior: calmo ? "auto" : "smooth"});
}
const clique = () => new Promise(r => { painel.onclick = e => { const b = e.target.closest("[data-v]"); if (b) { painel.onclick = null; r(b.dataset.v); } }; });
const seguir = (t = "Continuar") => `<button class="principal" data-v="ok">${t}</button>`;
const ouvir = t => `<button class="fala" data-fala="${esc(t)}">${ic("som")}Ouvir</button>`;
const estrelas = (n, total) => `<span class="est" role="img" aria-label="${n} de ${total} estrelas">${Array.from({length:total}, (_, i) => ic("estrela", i < n ? "on" : "")).join("")}</span>`;
const varios = () => E.pessoas.length > 1;
const topoCarta = (cor, titulo, direita = "") => `<div class="tema">${selo(cor)}<span>${titulo}</span>${direita}</div>`;
const quem = q => varios() ? `<p class="nota">${esc(q.nome)}</p>` : "";
function situacao(p) {
  return `<div class="estado">${estrelas(Math.min(p.estrelas, 5), 5)}<span>${p.pos ? `Casa ${p.pos} de 50` : "No início"}</span></div>`;
}
function rumo(q) { return `<p class="rumo">${ic("fim")}<span>Rumo a: <b>${esc(q.meta)}</b></span></p>`; }

/* Pergunta "o que você faz?". Com profissional, ele avalia; sozinho, a pessoa marca o que mais se parece. */
async function contarEstrategia(q, titulo, texto) {
  if (prof) {
    mostra(`${quem(q)}<h2>${esc(titulo)}</h2><p>${esc(texto)}</p><p class="nota">Conte em voz alta. O profissional ou o grupo diz se é algo que ajuda.</p>
      <div class="opcoes"><button class="principal" data-v="sim">Isso ajuda</button><button data-v="nao">Vamos pensar em outra ideia</button><button class="x" data-v="pula">Prefiro não responder agora</button></div>`);
    const v = await clique();
    return v === "sim" ? {ajuda:true} : {ajuda:false, pulou: v === "pula", nota:"Conversem sobre o que poderia ajudar mais nessa situação."};
  }
  const lista = embaralhar(ESTRATEGIAS);
  mostra(`${quem(q)}<h2>${esc(titulo)}</h2><p>${esc(texto)}</p><p class="nota">Pense ou diga em voz alta. Depois, toque no que mais se parece com a sua resposta.</p>
    <div class="chips">${lista.map((e, i) => `<button data-v="${i}">${esc(e.texto)}</button>`).join("")}</div><button class="x" data-v="pula">Prefiro não responder agora</button>`);
  const v = await clique();
  if (v === "pula") return {ajuda:false, pulou:true};
  const e = lista[v]; return {ajuda: !e.nota, estrategia: e.texto, nota: e.nota};
}

function criaIO(meu) {
  const io = {
    async vez(q, p) {
      guardar("cd2-partida", {E, prof}); porPinos(); camera(p.pos); anel(p.pos);
      if (varios()) {
        mostra(`<h2>${esc(q.nome)}, é a sua vez</h2>${rumo(q)}${seguir("Vamos lá")}${turma()}`); await clique();
      }
    },
    async rolar(q, p) {
      mostra(`<h2>${varios() ? esc(q.nome) + ", jogue o dado" : p.pos ? "Jogue o dado" : "Vamos começar"}</h2>${rumo(q)}<button class="principal" data-v="ok">Jogar o dado</button>${situacao(p)}${turma()}`);
      const b = painel.querySelector(".principal"); b.focus({preventScroll:true}); await clique(); b.disabled = true;
      const n = dado(); if (innerWidth <= 1000) scrollTo({top:0});
      await giraDado(n); if (meu !== codigo) return; painel.querySelector("h2").textContent = `Você tirou ${n}`;
      return n;
    },
    async mover(p, de, ate, jeito) {
      const el = $("#pino" + E.pinos.indexOf(p)); anel(null); if (innerWidth <= 1000) scrollTo({top:0});
      if (jeito === "atalho") {
        mostra(`<h2>Subindo a escada</h2><p>Você avança até a casa ${ate}.</p>`, false); toca(SONS.escada);
        el.classList.add("escada"); porPinos(); camera(ate); await espera(1100); el.classList.remove("escada");
      } else for (let i = de, s = Math.sign(ate - de); i !== ate; i += s) {
        if (meu !== codigo) return;
        el.classList.remove("pula"); void el.offsetWidth; el.classList.add("pula");
        p.pos = i + s; porPinos(); camera(p.pos); toca(SONS.passo); await espera(270);
      }
      if (meu !== codigo) return;
      p.pos = ate; porPinos(); anel(ate); await espera(350);
    },
    async carta(q, c) {
      const corpo = (sel, fim) => `${topoCarta(c.cor, DOMINIOS[c.cor].nome, estrelas(c.valor, c.valor))}${quem(q)}<p class="frase">${esc(c.texto)}</p>${sel ? "" : `<p class="nota">Esta frase é verdadeira ou falsa?</p>`}${ouvir(c.texto + " Verdadeiro ou falso?")}
        <div class="vf">${[["true","Verdadeiro"],["false","Falso"]].map(([v, t]) => `<button class="${sel === v ? "sel" : ""}" ${sel ? "disabled" : `data-v="${v}"`}>${t}</button>`).join("")}</div>${fim}`;
      mostra(corpo("", "")); const v = await clique();
      if (prof) {
        mostra(corpo(v, `<div class="resp"><b>Para conversar</b><p>O que fez você responder “${v === "true" ? "verdadeiro" : "falso"}”?${varios() ? " Alguém pensa diferente?" : ""}</p></div>${seguir("Ver a resposta")}`)); await clique();
      }
      return v === "true";
    },
    async resultado(q, p, c, certo, denovo) {
      toca(certo ? SONS.bom : SONS.pensa); const g = c.resposta ? "Verdadeiro" : "Falso";
      mostra(`${topoCarta(c.cor, DOMINIOS[c.cor].nome)}<p class="frase">${esc(c.texto)}</p>
        <div class="resp ${certo ? "bom" : "pensa"}"><b>${certo ? `Isso mesmo: ${g.toLowerCase()}` : `A resposta é: ${g.toLowerCase()}`}</b><p>${esc(c.porque)}</p></div>
        ${certo ? `<div class="estado">${estrelas(c.valor, c.valor)}<span>${c.valor > 1 ? `Você ganhou ${c.valor} estrelas` : "Você ganhou 1 estrela"}${denovo ? " e joga o dado outra vez" : ""}.</span></div>` : ""}${ouvir(g + ". " + c.porque)}${seguir()}`);
      await clique();
    },
    async escolherTema(q, p) {
      mostra(`${quem(q)}<h2>Escolha seu caminho</h2><p>Você caiu em uma placa. Aqui você vai escolher o tema da sua carta. Se acertar, sobe a escada até a casa ${ATALHOS[p.pos]}.</p>
        <div class="opcoes temas">${Object.entries(DOMINIOS).map(([c, d]) => `<button data-v="${c}">${selo(c)}${d.nome}</button>`).join("")}</div>`);
      return clique();
    },
    async obstaculo(q, p, o) {
      toca(SONS.pensa);
      const intro = `Aqui você vai ler uma situação do dia a dia de quem tem dor e dizer o que ajudaria.`;
      const regra = `Se a sua escolha ajudar, você avança ${REGRAS.avancoDesafio} casa. Se não, fica onde está.`;
      mostra(`${topoCarta("preta", "Desafio").replace(ICONES.preta, ICONES.x)}<h2>${varios() ? esc(q.nome) + ", você" : "Você"} caiu em um desafio</h2><p>${intro}</p><p>${regra}</p>${ouvir("Você caiu em um desafio. " + intro + " " + regra)}${seguir("Ver o desafio")}`);
      await clique();
      mostra(`${topoCarta("preta", "Desafio").replace(ICONES.preta, ICONES.x)}${quem(q)}<h2>${esc(o.titulo)}</h2><p>${esc(o.texto)}</p>${ouvir(o.texto + " O que ajudaria agora?")}<p><b>O que ajudaria agora?</b></p>
        <div class="opcoes">${embaralhar(o.opcoes.map((t, i) => [t, i])).map(([t, i]) => `<button data-v="${i}">${esc(t)}</button>`).join("")}<button class="outra" data-v="conto">Contar o que eu já faço</button></div>`);
      const v = await clique();
      if (v !== "conto") return {ajuda: v === "0"};
      const r = await contarEstrategia(q, "O que você já faz?", `${o.texto} Diga o que você faz, ou faria, numa hora assim.`);
      return r;
    },
    async fimObstaculo(q, p, o, r) {
      const b = r.ajuda; toca(b ? SONS.bom : SONS.pensa);
      mostra(`${topoCarta("preta", o.titulo).replace(ICONES.preta, ICONES.x)}<div class="resp ${b ? "bom" : "pensa"}"><b>${b ? "Boa estratégia" : r.pulou ? "Tudo bem" : "Vamos pensar em outra saída"}</b>
        ${r.nota ? `<p>${esc(r.nota)}</p>` : ""}<p>${esc(o.porque)}</p></div>
        <p><b>${b ? `Você avança ${REGRAS.avancoDesafio} casa.` : "Você fica onde está e continua o caminho na próxima rodada."}</b></p>${seguir()}`);
      await clique();
    },
    async bonus(q, p, b) {
      toca(SONS.bonus);
      const cab = `<div class="tema"><span class="selo" style="--c:var(--sol);--t:#1b2230">${ic("estrela")}</span><span>Carta bônus</span></div>`;
      if (b.tipo === "estrategia") {
        const r = await contarEstrategia(q, b.titulo, b.texto);
        if (r.pulou) return r;
        toca(r.ajuda ? SONS.bom : SONS.pensa);
        mostra(`${cab}<div class="resp ${r.ajuda ? "bom" : "pensa"}"><b>${r.ajuda ? "Isso ajuda. Continue." : "Vamos pensar em outra ideia"}</b>${r.nota ? `<p>${esc(r.nota)}</p>` : `<p>${r.estrategia ? `“${esc(r.estrategia)}” é algo que você já faz por você.` : "É algo que você já faz por você."}</p>`}</div>
          ${r.ajuda ? `<p><b>Você avança ${REGRAS.avancoBonus} casas.</b></p>` : ""}${seguir()}`);
        await clique(); return r;
      }
      if (b.tipo === "conte") {
        mostra(`${cab}${quem(q)}<h2>${esc(b.titulo)}</h2><p class="frase">${esc(b.texto)}</p>${b.titulo === "Seu próximo passo" ? rumo(q) : ""}<p class="nota">${varios() || prof ? "Conte para o grupo." : "Diga em voz alta ou pense com calma."} Ao terminar, avance ${REGRAS.avancoBonus} casas.</p>
          <button class="principal" data-v="sim">Já contei</button><button class="x" data-v="nao">Prefiro não responder agora</button>`);
        return {ajuda: await clique() === "sim"};
      }
      mostra(`${cab}${quem(q)}<h2>${esc(b.titulo)}</h2><p>${esc(b.texto)}</p><p class="nota">Pare se sentir desconforto ou tontura. Ao terminar, avance ${REGRAS.avancoBonus} casas.</p>
        <button class="principal" data-v="sim">Começar os 30 segundos</button><button class="x" data-v="nao">Prefiro não fazer agora</button>`);
      if (await clique() === "nao") return {ajuda:false};
      mostra(`${cab}<h2>${esc(b.titulo)}</h2>${b.respira ? `<div class="respira"><span></span></div>` : `<p class="frase">${esc(b.texto)}</p>`}<div class="tempo"><i></i></div><button data-v="fim">Terminar agora</button>`);
      const t0 = performance.now(), bola = painel.querySelector(".respira"), barra = painel.querySelector(".tempo i");
      let relogio;
      const tempo = new Promise(r => {
        const passo = () => {
          const s = (performance.now() - t0) / 1000; if (s >= 30 || !barra.isConnected) return r();
          barra.style.width = s / 30 * 100 + "%";
          // 10 s por ciclo: 4 s inspirando, 6 s soltando
          if (bola) { const cheio = s % 10 < 4; bola.classList.toggle("cheio", cheio); bola.style.transitionDuration = cheio ? "4s" : "6s"; bola.firstElementChild.textContent = cheio ? "Inspire" : "Solte o ar"; }
          relogio = setTimeout(passo, 100);
        }; passo();
      });
      await Promise.race([tempo, clique()]); clearTimeout(relogio); if (meu !== codigo) return; painel.onclick = null; toca(SONS.bom);
      return {ajuda:true};
    },
    async chegou(q, p) {
      if (E.pinos.length === 1 || E.pinos.every(o => o.pos === META)) return;
      toca(SONS.chegou); mostra(`<h2>${esc(q.nome)} chegou à sua meta</h2>${rumo(q)}<p>O grupo continua até que todos cheguem.</p>${seguir()}`); await clique();
    },
    async fim() { guardar("cd2-partida", null); toca(SONS.chegou); perto = false; camera(META); telaFinal(); }
  };
  // Se a pessoa saiu da partida, as etapas antigas param aqui e não mexem mais na tela.
  const parado = () => new Promise(() => {});
  return Object.fromEntries(Object.entries(io).map(([k, f]) => [k, async (...a) => { if (meu !== codigo) return parado(); const r = await f(...a); return meu === codigo ? r : parado(); }]));
}
function turma() {
  if (E.juntos || !varios()) return "";
  return `<ul class="todos">${E.pessoas.map(q => { const p = E.pinos[q.pino]; return `<li>${pinoSVG(q.cor)}<b>${esc(q.nome)}</b><span>${p.pos === META ? "chegou à meta" : p.pos ? "casa " + p.pos : "no início"}</span></li>`; }).join("")}</ul>`;
}

/* ---------- final: a meta, o que ajuda e o que conversar. Sem placar de acertos por pessoa. ---------- */
function telaFinal() {
  const frases = [...new Set(E.conversas)].map(id => CARTAS.find(c => c.id === id)), est = [...new Set(E.estrategias)];
  const s = varios();
  mostra(`<h2>${s ? "Vocês chegaram às suas metas" : "Você chegou à sua meta"}</h2>
    <ul class="todos" style="border:0;padding:0">${E.pessoas.map(q => `<li>${pinoSVG(q.cor)}<span>${s ? `<b>${esc(q.nome)}</b><br>` : ""}${esc(q.meta)}</span></li>`).join("")}</ul>
    <p class="frase">É possível viver bem mesmo com dor.</p>
    <div class="resp bom"><b>E na vida real?</b><p>Qual pequeno passo ${s ? "cada um pode" : "você pode"} dar nesta semana? Não é preciso esperar a dor sumir para começar.</p></div>
    ${est.length ? `<div><p><b>${s ? "O que vocês já fazem e ajuda" : "O que você já faz e ajuda"}</b></p><ul class="lista">${est.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}
    ${frases.length ? `<div><p><b>Frases para conversar mais</b></p><ul class="lista">${frases.map(c => `<li><b>${esc(c.texto)}</b> ${c.resposta ? "Verdadeiro" : "Falso"}. ${esc(c.porque)}</li>`).join("")}</ul></div>` : ""}
    <button class="principal" data-v="nova">Jogar de novo</button><button id="copia">Copiar resumo</button>${!s && !prof ? `<p class="alerta">${AVISO}</p>` : ""}<p class="nota">Leve suas dúvidas ao profissional que acompanha você. Este resumo não é uma avaliação clínica.</p>`);
  $("#copia").onclick = async e => {
    const t = [`ConheceDOR (versão ${VERSAO})`, ...E.pessoas.map(q => `${s ? q.nome + ": " : "Minha meta: "}${q.meta}`), ...(est.length ? ["", "O que já faço e ajuda:", ...est.map(x => "- " + x)] : []),
      ...(frases.length ? ["", "Frases para conversar:", ...frases.map(c => `- ${c.texto} (${c.resposta ? "verdadeiro" : "falso"}) ${c.porque}`)] : [])].join("\n");
    try { await navigator.clipboard.writeText(t); e.target.textContent = "Resumo copiado"; } catch { e.target.textContent = "Não foi possível copiar"; }
  };
  clique().then(sair);
}

/* ---------- preparo ---------- */
const CFG = ler("cd2-config") || {pessoas:[{nome:"", meta:""}], juntos:true, prof:false};
const salvaCfg = () => guardar("cd2-config", CFG);
function telaPessoas() {
  const n = CFG.pessoas.length, antes = ler("cd2-partida");
  mostra(`<h2>Um caminho até o que importa para você</h2>${antes?.E?.pinos ? `<p>Você tem uma partida em andamento.</p><button class="principal" id="retomar">Continuar partida</button><button id="refaz">Recomeçar partida<small>Volta ao Início, com as mesmas pessoas e metas.</small></button>` : ""}<p>Jogue o dado, responda às cartas e descubra o que ajuda a viver melhor com a dor.</p>
    <p class="nota">Para pessoas com dor musculoesquelética crônica: dor nos músculos, ossos ou articulações há mais de três meses.</p>
    <p class="alerta">${AVISO}</p>
    ${antes?.E?.pinos ? `<p class="nota">Ou comece uma partida nova:</p>` : ""}
    <fieldset><legend>${n > 1 ? "Quem vai jogar?" : "Como podemos chamar você?"}</legend><div id="nomes">${CFG.pessoas.map((p, i) => `<div class="lugar">${pinoSVG(CORES_PINO[i])}<input type="text" id="nome${i}" maxlength="18" autocomplete="off" aria-label="Nome da pessoa ${i + 1}" placeholder="${n > 1 ? "Pessoa " + (i + 1) : "Seu nome"}" value="${esc(p.nome)}">${n > 1 ? `<button class="x" data-tira="${i}" aria-label="Tirar pessoa ${i + 1}">Tirar</button>` : "<span></span>"}</div>`).join("")}</div>
    ${n < 4 ? `<button id="mais">Adicionar pessoa</button>` : ""}</fieldset>
    ${n > 1 ? `<label class="marca"><input type="checkbox" id="juntos" ${CFG.juntos ? "checked" : ""}><span><b>Todos juntos, com um só pino</b><small>Desmarque para cada pessoa ter o seu.</small></span></label>` : ""}
    <label class="marca"><input type="checkbox" id="prof" ${CFG.prof ? "checked" : ""}><span><b>Com um profissional</b><small>Pausa para conversar antes de mostrar as respostas.</small></span></label>
    <button class="principal" id="vai">Escolher ${n > 1 ? "as metas" : "minha meta"}</button>`, false);
  painel.onclick = null;
  painel.oninput = e => { if (e.target.id.startsWith("nome")) CFG.pessoas[+e.target.id.slice(4)].nome = e.target.value; else if (e.target.type === "checkbox") CFG[e.target.id] = e.target.checked; salvaCfg(); };
  painel.querySelectorAll("[data-tira]").forEach(b => b.onclick = () => { CFG.pessoas.splice(+b.dataset.tira, 1); salvaCfg(); telaPessoas(); });
  if ($("#mais")) $("#mais").onclick = () => { CFG.pessoas.push({nome:"", meta:""}); salvaCfg(); telaPessoas(); $("#nome" + (CFG.pessoas.length - 1)).focus(); };
  if ($("#retomar")) { $("#retomar").onclick = () => joga(antes.E, antes.prof); $("#refaz").onclick = () => joga(doInicio(antes.E), antes.prof); }
  $("#vai").onclick = () => telaMeta(0);
}
const nomeDe = i => CFG.pessoas[i].nome.trim() || (CFG.pessoas.length > 1 ? "Pessoa " + (i + 1) : "Você");
function telaMeta(i) {
  const p = CFG.pessoas[i], n = CFG.pessoas.length;
  mostra(`<h2>${p.nome.trim() || n > 1 ? esc(nomeDe(i)) + ", o" : "O"} que você quer voltar a fazer?</h2><p>Essa será a sua meta: o fim do caminho no tabuleiro.</p>
    <div class="chips">${METAS.map(m => `<button data-m="${esc(m)}" aria-pressed="${p.meta === m}">${esc(m)}</button>`).join("")}</div>
    <label><b>Ou escreva a sua</b><input type="text" id="meta" maxlength="50" autocomplete="off" value="${METAS.includes(p.meta) ? "" : esc(p.meta)}" style="margin-top:8px"></label>
    <button class="principal" id="vai">${i + 1 < n ? "Próxima pessoa" : "Começar"}</button><button class="x" id="volta">Voltar</button>`);
  const atual = () => { $("#vai").disabled = !p.meta.trim(); painel.querySelectorAll("[data-m]").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === p.meta)); salvaCfg(); };
  painel.oninput = e => { p.meta = e.target.value; atual(); };
  painel.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { p.meta = b.dataset.m; $("#meta").value = ""; atual(); });
  $("#volta").onclick = () => i ? telaMeta(i - 1) : telaPessoas();
  $("#vai").onclick = () => { if (i + 1 < n) telaMeta(i + 1); else joga(novaPartida(CFG.pessoas.map((q, k) => ({nome:nomeDe(k), meta:q.meta.trim(), cor:CORES_PINO[k]})), n === 1 || CFG.juntos), CFG.prof); };
  atual();
}
// Mesmas pessoas, metas e modo; pinos no Início e cartas embaralhadas de novo.
const doInicio = e => novaPartida(e.pessoas.map(({nome, meta, cor}) => ({nome, meta, cor})), e.juntos);
function joga(estado, comProf) {
  painel.onclick = null; $("#cubo-area").hidden = true; anel(null);
  E = estado; prof = comProf; codigo++; painel.oninput = null; $("#b-sair").hidden = false;
  $("#pinos").innerHTML = E.pinos.map((p, i) => `<div class="pino" id="pino${i}">${pinoSVG(p.cor)}</div>`).join("");
  perto = estreita(); $("#legenda").open = !estreita(); porPinos(); camera(E.pinos[E.pessoas[E.vez].pino].pos); scrollTo({top:0});
  jogarPartida(E, criaIO(codigo), {CARTAS, OBSTACULOS, BONUS});
}
function sair() {
  codigo++; E = null; guardar("cd2-partida", null); anel(null); $("#pinos").innerHTML = ""; $("#cubo-area").hidden = true; $("#b-sair").hidden = true;
  perto = false; $("#legenda").open = !estreita(); camera(0); telaPessoas(); scrollTo({top:0});
}

/* ---------- botões fixos ---------- */
painel.addEventListener("click", e => { const b = e.target.closest("[data-fala]"); if (b) falar(b.dataset.fala); });
$("#b-zoom").onclick = () => { perto = !perto; camera(); };
$("#b-som").onclick = e => { som = !som; e.target.textContent = som ? "Com som" : "Sem som"; e.target.setAttribute("aria-pressed", som); };
$("#b-regras").onclick = () => $("#dlg-regras").showModal(); $("#fechar-regras").onclick = () => $("#dlg-regras").close();
$("#b-sair").onclick = () => $("#dlg-sair").showModal(); $("#fica").onclick = () => $("#dlg-sair").close(); $("#recomeca").onclick = () => { $("#dlg-sair").close(); joga(doInicio(E), prof); }; $("#sai").onclick = () => { $("#dlg-sair").close(); sair(); };
$("#temas-regras").innerHTML = Object.entries(DOMINIOS).map(([c, d]) => `<li>${selo(c)}${d.nome}</li>`).join("");
$("#versao").textContent = "Versão " + VERSAO;
$("#figuras").innerHTML = FIGURAS;
$("#legenda ul").innerHTML = [...Object.entries(DOMINIOS).map(([c, d]) => [c, d.nome]), ["x", "Desafio"], ["escolha", "Escolha seu caminho"]].map(([c, n]) => `<li data-c="${c}">${selo(c)}${n}</li>`).join("");
// No celular a legenda abre com um toque, para não empurrar a carta; na tela maior fica sempre visível.
const ajustaLegenda = () => { if (!estreita()) $("#legenda").open = true; }; addEventListener("resize", ajustaLegenda);
$("#legenda").open = !estreita();
$("#b-anima").hidden = calmo;
$("#b-anima").onclick = e => { const p = document.body.classList.toggle("parado"); e.target.textContent = p ? "Ligar animações" : "Pausar animações"; };
const obs = new ResizeObserver(() => camera()); obs.observe($("#palco"));
camera(0); telaPessoas();
}
