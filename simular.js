// node simular.js : joga milhares de partidas sem tela para medir a duração depois de mudar uma regra.
const M = require("./motor.js"), D = require("./dados.js");
async function lote(n, juntos, h, N = 4000) {
  let rod = [], car = [], x = 0, atalho = 0, bon = 0, rep = 0;
  for (let k = 0; k < N; k++) {
    const E = M.novaPartida(Array(n).fill({nome:"a"}), juntos), nada = async () => {}, ids = [];
    const io = {vez:nada, resultado:nada, fim:nada, chegou:nada, rolar: async () => M.dado(),
      mover: async (p, a, b, j) => { if (j === "atalho") { atalho++;  } }, carta: async (q, c) => { ids.push(c.id); return Math.random() < h ? c.resposta : !c.resposta; },
      escolherTema: async () => M.embaralhar(Object.keys(M.DOMINIOS))[0], obstaculo: async () => { x++; return {ajuda: Math.random() < h}; }, fimObstaculo:nada,
      bonus: async () => { bon++; return {ajuda:true}; }};
    await M.jogarPartida(E, io, D); rod.push(E.rodada); car.push(ids.length); if (new Set(ids).size < ids.length) rep++;
  }
  const f = a => { a.sort((x, y) => x - y); return [.1, .5, .9].map(p => a[Math.floor(a.length * p)]).join("/"); };
  console.log(`${n} pessoa(s) ${juntos ? "um pino" : "pinos separados"}, acerto ${h}: rodadas ${f(rod)} | cartas ${f(car)} | obstáculos ${(x/N).toFixed(1)}, escadas ${(atalho/N).toFixed(2)}, bônus ${(bon/N).toFixed(1)} | repete carta ${(100*rep/N).toFixed(0)}%`);
}
(async () => { for (const a of [[1,true,.4],[1,true,.7],[1,true,.9],[4,true,.7],[4,false,.7]]) await lote(...a); })();
