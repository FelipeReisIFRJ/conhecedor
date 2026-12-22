"""Personagens e paisagem do tabuleiro, em SVG plano. Cada figura tem a origem (0,0) no chão, entre os pés."""
TINTA = "#1b2230"
MORENA, NEGRA, CLARA = ("#c98a5f", "#b27348"), ("#8a5638", "#74452b"), ("#f0c3a0", "#dfa883")

def traco(d, cor, w, extra=""): return f'<path d="{d}" fill="none" stroke="{cor}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'
def forma(d, cor, extra=""): return f'<path d="{d}" fill="{cor}" {extra}/>'
def elipse(x, y, a, b, cor, extra=""): return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{cor}" {extra}/>'
def sombra(a, y=2): return elipse(0, y, a, 9, "#7f9a4e", 'opacity=".28"')
def tenis(x, y, cor="#fff"): return forma(f"M{x-13} {y-20}h24q3 8 17 11q9 3 8 11h-49z", cor) + forma(f"M{x-13} {y-3}h49v5q0 3-3 3h-43q-3 0-3-3z", TINTA)

def rosto(x, y, pele, humor):
    e = elipse(x, y, 27, 30, pele[0]) + elipse(x - 27, y + 3, 6, 8, pele[0]) + elipse(x + 27, y + 3, 6, 8, pele[0])
    if humor == "dor":
        e += traco(f"M{x-19} {y-6}l12-6M{x+19} {y-6}l-12-6", TINTA, 3.5) + traco(f"M{x-16} {y+2}q5 4 10 0M{x+6} {y+2}q5 4 10 0", TINTA, 3) + traco(f"M{x-8} {y+16}q4-5 8 0t8 0", TINTA, 3.5)
    elif humor == "calmo":
        e += traco(f"M{x-16} {y+1}q5 5 10 0M{x+6} {y+1}q5 5 10 0", TINTA, 3) + traco(f"M{x-7} {y+13}q7 6 14 0", TINTA, 3.5)
    else:
        e += f'<g class="pisca" style="transform-origin:{x}px {y}px">' + elipse(x - 10, y, 3.2, 4, TINTA) + elipse(x + 10, y, 3.2, 4, TINTA) + "</g>" + forma(f"M{x-11} {y+9}h22q-1 13-11 13t-11-13z", "#fff")
        e += elipse(x - 18, y + 9, 5, 3.5, "#ee7d6b", 'opacity=".5"') + elipse(x + 18, y + 9, 5, 3.5, "#ee7d6b", 'opacity=".5"')
    return e
CABELO = "#3a2620"
def lia(humor):  # a mesma pessoa abre e fecha o caminho
    x, y = 0, -256
    atras = forma(f"M{x-37} {y+36}q-10-34 0-50q10-24 37-24t37 24q10 16 0 50q-37 12-74 0z", CABELO)
    franja = forma(f"M{x-29} {y+2}q-4-37 29-37t29 37q-8-20-26-22q-8 14-32 22z", CABELO)
    return atras, rosto(x, y, MORENA, humor) + franja
def tronco(cor, base=-112): return forma(f"M-37 -192q2-26 26-28h22q24 2 26 28l-5 {base+192}q-32 8-64 0z", cor)
def pernas(cor, a=-17, b=17): return traco(f"M-15 -116L{a} -26", cor, 33) + traco(f"M15 -116L{b} -26", cor, 33)

def inicio():
    """Dor musculoesquelética em vários lugares: postura neutra, e um ponto acende de cada vez."""
    atras, cab = lia("dor"); pele = MORENA[0]
    lugares = [(-19, -209), (36, -190), (-47, -114), (27, -118), (-18, -64), (22, -14)]  # pescoço, ombro, mão, região lombar e quadril, joelho, pé
    pontos = "".join(f'<g class="ponto" style="transform-origin:{x}px {y}px;animation-delay:{k * 1.3 - 7.8:.1f}s"><circle cx="{x}" cy="{y}" r="19" fill="#ff4d4d" opacity=".35"/><circle cx="{x}" cy="{y}" r="10" fill="#ea2f3a" stroke="#fff" stroke-width="3.5"/></g>' for k, (x, y) in enumerate(lugares))
    return (sombra(62) + pernas("#34508f", -19, 19) + tenis(-21, 0) + tenis(18, 0) + '<g class="curva" style="transform-origin:0px -112px">' + atras
        + traco("M0 -232V-214", MORENA[1], 21) + tronco("#f28a6a") + traco("M30 -197L51 -157", "#e2734f", 25) + traco("M51 -155L47 -114", pele, 18)
        + traco("M-30 -197L-51 -157", "#e2734f", 25) + traco("M-51 -155L-47 -114", pele, 18) + cab + "</g>" + pontos)

def chegada():
    atras, cab = lia("feliz"); pele = MORENA[0]
    cao = ('<g transform="translate(118 0)">' + traco("M42 -52q24 -12 20 -32", "#a8673a", 11, 'class="rabo" style="transform-origin:42px -52px"') + traco("M-22 -38V-8M-8 -38V-8M28 -38V-8M40 -38V-8", "#a8673a", 13)
        + forma("M-34 -66q0-10 12-10h52q22 0 22 20t-20 22h-46q-20 0-20-20z", "#bd7a48") + '<g class="cabeca" style="transform-origin:-22px -66px">' + elipse(-36, -82, 25, 22, "#bd7a48") + elipse(-54, -75, 14, 11, "#e3b48c") + elipse(-64, -79, 5, 4.5, TINTA)
        + elipse(-42, -87, 3.2, 3.8, TINTA) + forma("M-30 -102q18-2 20 14t-10 22q-10-12-10-36z", "#8c5229") + "</g>" + traco("M-26 -62q8 6 16 4", "#ef5b5b", 8) + "</g>")
    return (sombra(150) + traco("M44 -122Q62 -78 96 -62", "#34508f", 5) + cao + pernas("#34508f", -19, 19) + tenis(-21, 0) + tenis(18, 0) + atras
        + traco("M0 -232V-214", MORENA[1], 21) + tronco("#f28a6a") + traco("M30 -197L52 -158", "#e2734f", 25) + traco("M52 -156L44 -122", pele, 18) + cab
        + traco("M-30 -197L-66 -226", "#e2734f", 25) + '<g class="aceno" style="transform-origin:-66px -228px">' + traco("M-66 -228L-74 -278", pele, 18) + elipse(-75, -287, 12, 14, pele) + "</g>")

def calma():
    p = CLARA[0]; blusa, calca = "#f3b63f", "#2f8f8a"
    c = f'<g transform="translate(0 74)">' + elipse(0, -293, 21, 19, "#d3d7e0") + forma("M-34 -240q-8-46 34-48t34 48q-34 10-68 0z", "#d3d7e0") + rosto(0, -256, CLARA, "calmo") + forma("M-29 -252q-4-38 29-37t29 37q-10-18-29-18t-29 18z", "#e4e7ee") + "</g>"
    return ("".join(f'<circle class="onda" cx="0" cy="-120" r="92" fill="none" stroke="#fff" stroke-width="7" style="transform-origin:0px -120px;animation-delay:{d}s"/>' for d in (0, 3)) + elipse(0, -6, 112, 17, "#8a7be0") + elipse(0, -11, 112, 15, "#a397ee") + '<g class="ar" style="transform-origin:0px -30px">' + traco("M0 -158V-140", CLARA[1], 21)
        + f'<g transform="translate(0 74)">{tronco(blusa, -100)}</g>' + c + "</g>"
        + traco("M-18 -40Q-86 -46 -84 -26Q-60 -14 20 -22", calca, 30) + traco("M18 -40Q86 -46 84 -26Q60 -14 -14 -20", "#37a59f", 30)
        + traco("M-32 -122L-60 -84", "#e2a22c", 24) + traco("M-60 -82L-74 -54", p, 17) + traco("M32 -122L60 -84", "#e2a22c", 24) + traco("M60 -82L74 -54", p, 17))

def exercicio():
    p = NEGRA[0]; cam = "#5a7be0"
    def halter(x, y): return traco(f"M{x-24} {y}H{x+24}", "#8b93a5", 8) + traco(f"M{x-24} {y-13}V{y+13}M{x+24} {y-13}V{y+13}", TINTA, 13)
    cab = rosto(0, -256, NEGRA, "feliz").replace("#ee7d6b", "#d9674f")
    cab += forma("M-29 -254q-6-38 29-38t29 38q-4-16-10-19q-19-6-38 0q-6 3-10 19z", "#17151c")
    barba = forma("M-29 -258q0 50 29 52q29-2 29-52z", "#17151c")
    return (sombra(66) + traco("M-15 -112L-24 -30", p, 24) + traco("M15 -112L26 -30", p, 24) + traco("M-24 -34V-20M26 -34V-20", "#fff", 24) + tenis(-26, 0, "#f28a6a") + tenis(25, 0, "#f28a6a")
        + traco("M-16 -118L-20 -82", TINTA, 38) + traco("M16 -118L21 -82", TINTA, 38) + '<g class="esforco">' + traco("M0 -232V-214", NEGRA[1], 23) + tronco(cam)
        + traco("M-31 -196L-54 -156", "#4767cf", 27) + '<g class="braco2" style="transform-origin:-54px -154px">' + traco("M-54 -154L-60 -112", p, 19) + halter(-61, -104) + "</g>" + barba + cab
        + '<g class="braco" style="transform-origin:58px -152px">' + traco("M58 -152L70 -200", p, 19) + halter(71, -209) + "</g>" + traco("M31 -196L57 -154", "#4767cf", 27) + "</g>")

def sono():
    """Insônia: mesma escala, rosto e chão das outras figuras. A noite aparece no balão de pensamento."""
    p, pj, pj2, cab = CLARA, "#5fb7a5", "#469a8a", "#7a4a2c"
    balao = ('<g class="ideia" style="transform-origin:40px -100px"><g transform="translate(-2 -4) scale(.9)">' + elipse(42, -101, 5, 5, "#fff") + elipse(25, -107, 8, 7.5, "#fff")
        + forma("M-152 -84q-20-2-20-22t22-22q10-18 34-13q18-12 36-1q22-10 36 3q24-3 27 15q14 18-4 32q-10 10-26 8z", "#fff")
        + '<circle cx="-128" cy="-109" r="16" fill="#f7bd2f"/><circle cx="-120" cy="-114" r="14" fill="#fff"/>'
        + f'<text x="-54" y="-101" text-anchor="middle" font-family="Nunito Sans,Avenir Next,Segoe UI,sans-serif" font-weight="800" font-size="33" fill="{TINTA}">3:00</text></g></g>')
    cabeca = ('<g class="vira" style="transform-origin:96px -66px"><g transform="translate(96 156)">' + elipse(0, -256, 27, 30, p[0]) + elipse(-27, -253, 6, 8, p[0]) + elipse(27, -253, 6, 8, p[0])
        + forma("M-29 -254q-6-38 29-38t29 38q-5-15-11-17q-9 5-17-2q-9 8-19 2q-7 3-11 15z", cab)
        + '<g class="sonolento" style="transform-origin:0px -253px"><g class="olhar">' + elipse(-10, -254, 3.4, 4.4, TINTA) + elipse(10, -254, 3.4, 4.4, TINTA) + "</g></g>"
        + traco("M-15 -245q5 4 10 0M5 -245q5 4 10 0", p[1], 3) + traco("M-18 -264l10-4M18 -264l-10-4", TINTA, 3.2) + traco("M-6 -235q6-5 12 0", TINTA, 3.5) + "</g></g>")
    return (sombra(196, 0) + traco("M150 -108V-6M-176 -58V-6", "#a8673a", 15) + '<rect x="-176" y="-36" width="326" height="24" rx="9" fill="#fff"/><rect x="-176" y="-18" width="326" height="12" rx="6" fill="#c98a5f"/>'
        + '<rect x="62" y="-104" width="82" height="68" rx="24" fill="#fff"/><rect x="62" y="-66" width="82" height="30" rx="14" fill="#e6eaf5"/>'
        + traco("M96 -78V-62", p[1], 21) + forma("M56 -32q-3-34 26-36h28q28 2 25 36z", pj) + cabeca
        + '<g class="coberta" style="transform-origin:0px -30px">' + forma("M-170 -30v-20q0-20 19-24q18-2 28 10q90-8 176-5q24 2 26 22v17z", "#8a7be0") + forma("M34 -69l19 0q24 2 26 22v17h-34q3-24-11-39z", "#a397ee") + "</g>"
        + traco("M124 -56Q116 -38 90 -44", pj2, 21) + '<g class="dedos" style="transform-origin:88px -44px">' + traco("M88 -44L66 -50", p[0], 16) + "</g>" + balao)

def arvore(x, y, k=1, cor="#8fc46a"): return f'<g transform="translate({x} {y}) scale({k})">' + elipse(0, 0, 34, 7, "#7f9a4e", 'opacity=".25"') + traco("M0 0V-52", "#a8794f", 11) + elipse(0, -84, 38, 46, cor) + elipse(12, -92, 20, 28, "#fff", 'opacity=".16"') + "</g>"
def moita(x, y, k=1, cor="#9fce79"): return f'<g transform="translate({x} {y}) scale({k})">' + forma("M-46 0q-6-26 18-28q8-24 32-16q26-8 30 16q22 4 14 28z", cor) + "</g>"
def nuvem(x, y, k=1): return f'<g transform="translate({x} {y}) scale({k})">' + forma("M-60 0q-22 0-22-20t24-20q6-28 36-26q22-18 42 6q28-4 30 20q24 2 24 20t-22 20z", "#fff", 'opacity=".85"') + "</g>"

def sol(): return '<circle class="halo" cx="0" cy="0" r="96" fill="#ffd55e" opacity=".3" style="transform-origin:0px 0px"/><circle r="66" fill="#ffd55e"/>'
def ceu(): return '<g class="nuvem">' + nuvem(0, 0, 1.05) + '</g><g class="nuvem lenta">' + nuvem(-255, 132, .6) + "</g>"
# nome: (desenho, x, y, escala, caixa [x, y, largura, altura] em coordenadas da figura)
FIGURAS = {
  "sol": (sol, 2050, 140, 1, (-100, -100, 200, 200)), "ceu": (ceu, 1830, 160, 1, (-330, -70, 440, 220)),
  "chegada": (chegada, 1790, 540, 1.1, (-120, -320, 320, 335)), "calma": (calma, 1655, 900, 1.12, (-150, -260, 300, 280)),
  "exercicio": (exercicio, 1925, 900, 1.05, (-150, -310, 300, 325)), "sono": (sono, 1040, 1258, 1, (-200, -150, 400, 162)),
  "inicio": (inicio, 150, 1384, 1, (-100, -310, 200, 325)),
}
