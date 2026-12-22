// Regras do ConheceDOR, sem nada de tela. jogo.js e simular.js usam este mesmo motor.
if (typeof require !== "undefined") Object.assign(globalThis, require("./casas.js"));
const REGRAS = {
  lancesPorVez: 2,      // artigo: no máximo 2 lances de dado por vez
  estrelasBonus: 5,     // a cada 5 estrelas, uma carta bônus
  avancoDesafio: 1,     // casas ganhas no desafio quando a escolha ajuda; ninguém perde casas
  avancoBonus: 2        // casas ganhas ao cumprir uma carta bônus
};
const DOMINIOS = {
  vermelha: {nome:"Pensar no pior",       escala:"Catastrofismo"},
  laranja:  {nome:"Medo de se mexer",     escala:"Cinesiofobia"},
  verde:    {nome:"Viver além da dor", escala:"Aceitação"},
  preta:    {nome:"Emoções e humor",      escala:"Ansiedade"},
  azul:     {nome:"O que ajuda na dor",   escala:"Atitudes"},
  branca:   {nome:"Como a dor funciona",  escala:"Conhecimento"}
};
const META = CASAS.length - 1;
const ATALHOS = {9:13, 31:35, 40:44};
const dado = () => 1 + Math.floor(Math.random() * 6);
function embaralhar(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// pessoas: [{nome, meta, cor}]. juntos = todos movem o mesmo pino.
function novaPartida(pessoas, juntos) {
  const pino = cor => ({cor, pos:0, estrelas:0});
  return {
    juntos, vez:0, rodada:1, montes:{}, conversas:[], estrategias:[],
    pessoas: pessoas.map((p, i) => ({...p, pino: juntos ? 0 : i})),
    pinos: juntos ? [pino(pessoas[0].cor)] : pessoas.map(p => pino(p.cor))
  };
}
function comprar(E, monte, lista) {
  if (!E.montes[monte]?.length) E.montes[monte] = embaralhar(lista.map((_, i) => i));
  return lista[E.montes[monte].pop()];
}
const acabou = E => E.pinos.every(p => p.pos === META);

// io: funções assíncronas que mostram algo ou pedem uma decisão.
async function jogarPartida(E, io, D) {
  const mover = async (p, ate, jeito) => {
    const de = p.pos; ate = Math.max(0, Math.min(META, ate));
    if (ate !== de) { p.pos = ate; await io.mover(p, de, ate, jeito); }
    return p.pos === META;
  };
  while (!acabou(E)) {
    const q = E.pessoas[E.vez], p = E.pinos[q.pino];
    if (p.pos < META) {
      await io.vez(q, p);
      let lances = REGRAS.lancesPorVez;
      while (lances-- > 0) {
        if (await mover(p, p.pos + await io.rolar(q, p), "andar")) break;
        const tipo = CASAS[p.pos][0];

        if (tipo === "x") {
          const o = comprar(E, "x", D.OBSTACULOS);
          // r: {ajuda: bool, estrategia?: texto dito pela própria pessoa}
          const r = await io.obstaculo(q, p, o);
          if (r.estrategia && r.ajuda) E.estrategias.push(r.estrategia);
          await io.fimObstaculo(q, p, o, r);
          if (r.ajuda) await mover(p, p.pos + REGRAS.avancoDesafio, "andar");
          break;
        }

        const escolha = tipo === "escolha", cor = escolha ? await io.escolherTema(q, p) : tipo;
        const c = comprar(E, cor, D.CARTAS.filter(c => c.cor === cor));
        const resp = await io.carta(q, c), certo = resp === c.resposta;
        if (certo) p.estrelas += c.valor; else E.conversas.push(c.id);
        await io.resultado(q, p, c, certo, lances > 0 && !escolha);
        if (!certo) break;
        if (escolha) { lances = 0; await mover(p, ATALHOS[p.pos], "atalho"); }

        if (p.estrelas >= REGRAS.estrelasBonus) {
          p.estrelas -= REGRAS.estrelasBonus;
          const b = comprar(E, "bonus", D.BONUS), r = await io.bonus(q, p, b);
          if (r.estrategia && r.ajuda) E.estrategias.push(r.estrategia);
          if (r.ajuda && await mover(p, p.pos + REGRAS.avancoBonus, "andar")) break;
        }
      }
      if (p.pos === META) await io.chegou(q, p);
    }
    E.vez = (E.vez + 1) % E.pessoas.length;
    if (E.vez === 0 && !acabou(E)) E.rodada++;
  }
  await io.fim();
}
if (typeof module !== "undefined") module.exports = {REGRAS, DOMINIOS, CASAS, META, ATALHOS, dado, embaralhar, novaPartida, jogarPartida};
