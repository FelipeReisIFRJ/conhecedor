"""Gera tabuleiro.svg, figuras.js e casas.js. Uso: python3 gerar_tabuleiro.py   (precisa de numpy; ícones em icones/)
Mesmo número de casas de cada tipo da arte original, num traçado regular de cinco fileiras. As placas saíram de 26 e 39
para 31 e 40, para que nenhum atalho suba mais de 4 casas."""
import json, pathlib, re
import numpy as np
import figuras as f
aqui = pathlib.Path(__file__).resolve().parent; icones = aqui / "icones"
B = "vermelha laranja azul preta x verde vermelha preta escolha vermelha verde branca laranja verde vermelha branca preta azul laranja verde x laranja vermelha azul branca laranja preta branca verde branca escolha x branca preta azul vermelha branca laranja branca escolha verde vermelha x verde laranja preta vermelha laranja branca verde".split()
ATALHOS = {9: 13, 31: 35, 40: 44}
COR = dict(vermelha="#ea5252", laranja="#f79a3e", verde="#23a068", preta="#474f66", azul="#6cc4ee", branca="#d9dff0", x="#ffffff", escolha="#2747b8")
ICO = dict(vermelha="cloud-rain", laranja="footprints", verde="heart", preta="smile", azul="life-buoy", branca="bell-ring", x="mountain", escolha="signpost")
ESCURO = {"azul", "branca", "x", "laranja"}
OX, OY, W, H = 0, 0, 2230, 1470; tinta = "#1b2230"
MEIA = 59; VAO = 6; RELEVO = 11
FUNDO = dict(vermelha="#bd3438", laranja="#cf7318", verde="#167a4d", preta="#2d3345", azul="#3f9ac6", branca="#aab4cd", x="#1b2230", escolha="#182f85")
# Curva de 3 casas entre fileiras: 9 fica bem abaixo da 13, a 31 da 35 e a 40 da 44.
PASSO = 158; R = 3 * PASSO / np.pi; XE = 372; Y1 = 1340
def reta(x0, x1, y): n = int(abs(x1 - x0)); return np.c_[np.linspace(x0, x1, n, endpoint=False), np.full(n, y)]
def curva(x, y, lado): a = np.linspace(np.pi / 2, -np.pi / 2, 480, endpoint=False); return np.c_[x + lado * R * np.cos(a), y - R + R * np.sin(a)]
E_, D1, D2 = XE - PASSO / 2, XE + 9.5 * PASSO, XE + 5.5 * PASSO
X = np.vstack([reta(E_, D1, Y1), curva(D1, Y1, 1), reta(D1, E_, Y1 - 2*R), curva(E_, Y1 - 2*R, -1), reta(E_, D2, Y1 - 4*R), curva(D2, Y1 - 4*R, 1),
               reta(D2, E_, Y1 - 6*R), curva(E_, Y1 - 6*R, -1), reta(E_, XE + 7.35 * PASSO, Y1 - 8*R)])
L = np.r_[0, np.cumsum(np.hypot(*np.diff(X, axis=0).T))]
em = lambda s: np.array([np.interp(s, L, X[:, j]) for j in (0, 1)]).T
def borda(s, lado):
    s = np.atleast_1d(s); d = em(s + 4) - em(s - 4); d /= np.hypot(*d.T)[:, None]
    return em(s) + lado * np.c_[-d[:, 1], d[:, 0]]
lim = PASSO * np.arange(1, 52.0); C = em((lim[1:] + lim[:-1]) / 2)
def caminho(pts): return "M" + "L".join(f"{a:.1f} {b:.1f}" for a, b in pts) + "Z"
def icone(nome, x, y, tam, cor):
    m = re.search(r"<svg[^>]*>(.*)</svg>", (icones / f"{nome}.svg").read_text(), re.S).group(1)
    return f'<g transform="translate({x-tam/2:.1f} {y-tam/2:.1f}) scale({tam/24:.3f})" fill="none" stroke="{cor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">{" ".join(m.split())}</g>'
o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{OX} {OY} {W} {H}">',
     f'<rect width="{W}" height="{H}" fill="#e3f1f7"/>',
     f'<path d="M0 330Q420 210 900 300T1750 270T{W} 210V{H}H0z" fill="#e6f1cd"/><path d="M0 700Q380 590 860 700T1700 640T{W} 690V{H}H0z" fill="#dbebbb"/><path d="M0 1130Q520 1010 1080 1120T{W} 1060V{H}H0z" fill="#cee3a7"/>']
fita = " ".join(f"{a:.0f},{b:.0f}" for a, b in em(np.linspace(6, L[-1], 700)))
o.append(f'<g fill="none" stroke-width="{2*MEIA+30}" stroke-linecap="round" stroke-linejoin="round"><polyline points="{fita}" stroke="#7f9a4e" opacity=".3" transform="translate(0 24)"/><polyline points="{fita}" stroke="#fff"/></g>')
for i, cor in enumerate(["inicio"] + B):
    s0, s1 = PASSO * i + VAO, PASSO * (i + 1) - VAO
    if cor == "inicio": s0 += 4
    s = np.linspace(s0 + 14, s1 - 14, 14); q = MEIA - 14
    d = caminho(np.vstack([borda(s, q), borda(s[::-1], -q)]))
    topo, baixo = (tinta, "#000") if cor == "inicio" else (COR[cor], FUNDO[cor])
    P_ = lambda c, dy, w=28: f'<path d="{d}" fill="{c}" stroke="{c}" stroke-width="{w}" stroke-linejoin="round" transform="translate(0 {dy})"/>'
    o.append(P_(baixo, RELEVO / 2) + (P_(tinta, -RELEVO / 2) + P_(topo, -RELEVO / 2, 18) if cor == "x" else P_(topo, -RELEVO / 2)))
for a, b in ATALHOS.items():
    p, q = C[a - 1], C[b - 1]; v = (q - p) / np.hypot(*(q - p)); n = np.array([-v[1], v[0]]) * 25
    p, q = p + v * 62, q - v * 58
    m = max(3, int(np.hypot(*(q - p)) // 30))
    g = "".join(f'<path d="M{x[0]:.0f} {x[1]:.0f}L{y[0]:.0f} {y[1]:.0f}"/>' for x, y in [(p + n, q + n), (p - n, q - n)] + [(p + (q - p) * k / m + n, p + (q - p) * k / m - n) for k in range(1, m)])
    o += [f'<g stroke="#fff" stroke-width="22" stroke-linecap="round">{g}</g>', f'<g stroke="{COR["escolha"]}" stroke-width="10" stroke-linecap="round">{g}</g>']
for i, cor in enumerate(B): o.append(icone(ICO[cor], *C[i], 62 if cor != "escolha" else 70, tinta if cor in ESCURO else "#fff"))
F = em(L[-1])
o += [f'<circle cx="{F[0]:.0f}" cy="{F[1]+8:.0f}" r="86" fill="#d9a21c"/><circle cx="{F[0]:.0f}" cy="{F[1]-4:.0f}" r="86" fill="#ffc933"/><circle cx="{F[0]:.0f}" cy="{F[1]-4:.0f}" r="66" fill="#fff"/>', icone("flag", F[0], F[1] - 4, 78, tinta)]
o.append(f'<text x="{em(PASSO/2)[0]+2:.0f}" y="{Y1+5}" text-anchor="middle" font-family="Nunito Sans,Avenir Next,Segoe UI,sans-serif" font-weight="800" font-size="35" fill="#fff">Início</text>')
o += [f.arvore(1470, 880, 1.15), f.arvore(2130, 860, 1.25, "#7db75c"), f.arvore(1500, 640, .8), f.moita(1560, 885, .9), f.arvore(2140, 1330, 1.1, "#7db75c"), f.moita(2060, 1375), f.moita(60, 1000, .8),
      f.arvore(560, 650, .8), f.moita(640, 652, .7), f.moita(960, 652, .6), f.arvore(880, 950, .82, '#7db75c'), f.moita(960, 952, .75), f.moita(450, 950, .6), f.moita(760, 348, .7), f.arvore(1180, 346, .78), "</svg>"]
(aqui / "tabuleiro.svg").write_text("".join(o))
casas = [["inicio", round(em(PASSO/2)[0]), Y1]] + [[b, round(x), round(y)] for b, (x, y) in zip(B, C)] + [["fim", round(F[0]), round(F[1])]]
ic = {k: icone(v, 12, 12, 24, "currentColor").replace("translate(0.0 0.0) scale(1.000)", "") for k, v in {**ICO, "fim": "flag", "escudo": "shield-check", "estrela": "star", "som": "volume-2"}.items()}
figs = {}
for nome, (des, x, y, k, (bx, by, bw, bh)) in f.FIGURAS.items():
    pc = lambda v, t: f"{v / t * 100:.3f}%"
    figs[nome] = f'<svg class="fig" viewBox="{bx} {by} {bw} {bh}" style="left:{pc(x + bx*k, W)};top:{pc(y + by*k, H)};width:{pc(bw*k, W)}">{des()}</svg>'
(aqui / "figuras.js").write_text("// Gerado por gerar_tabuleiro.py a partir de figuras.py. Não edite à mão.\nconst FIGURAS = " + json.dumps("".join(figs.values()), ensure_ascii=False) + ";\n")
(aqui / "casas.js").write_text("// Gerado por gerar_tabuleiro.py. Não edite à mão.\n" + f"const CASAS = {json.dumps(casas)};\nconst VISTA = {json.dumps(dict(x=OX, y=OY, w=W, h=H))};\nconst ICONES = {json.dumps(ic)};\n" + 'if (typeof module !== "undefined") module.exports = {CASAS};\n')
