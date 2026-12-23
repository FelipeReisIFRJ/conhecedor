# ConheceDOR: versão digital

Jogo de tabuleiro para educação em dor, para pessoas com **dor musculoesquelética crônica**. Joga-se no navegador, sozinho ou em grupo de até 4 pessoas no mesmo aparelho, com ou sem um profissional conduzindo.

Desenvolvido pelo grupo [Pesquisa em Dor](https://www.pesquisaemdor.com.br). Este projeto só foi possível pelas doações dos Amigos do PED na campanha de crowdfunding.

> O jogo é educativo e não substitui a avaliação de um profissional de saúde.

## Jogar
Abra `index.html` no navegador. Não precisa de instalação, servidor nem internet.

## Como funciona
- Cada pessoa escolhe uma **meta**, algo que quer voltar a fazer. O caminho de 50 casas termina nela.
- **Cartas:** 126 frases de verdadeiro ou falso em 6 temas. Acertar dá mais um lance (máximo de 2 por vez) e de 1 a 3 estrelas.
- **Placa azul:** a pessoa escolhe o tema; se acertar, sobe a escada (4 casas).
- **Desafio:** uma situação do dia a dia. Quem escolhe o que ajuda avança 1 casa; quem não escolhe fica onde está.
- **Carta bônus:** a cada 5 estrelas. Pede para contar o que já ajuda ou fazer algo por 30 segundos, e avança 2 casas.
- Ninguém perde casas, e não há placar de acertos por pessoa.

## Privacidade
Nada é enviado. Nomes, metas e a partida em andamento ficam só na aba do navegador e somem quando ela é fechada. Em aparelho compartilhado, feche a aba ao terminar.

## Editar
| Arquivo | O que tem |
|---|---|
| `dados.js` | Cartas, desafios, cartas bônus, estratégias e metas sugeridas |
| `motor.js` | Regras (`REGRAS`), nomes dos temas (`DOMINIOS`) e atalhos (`ATALHOS`) |
| `index.html`, `estilo.css`, `jogo.js` | Telas |
| `figuras.py`, `gerar_tabuleiro.py` | Personagens, paisagem e caminho |

- **Textos e regras:** edite `dados.js` ou `motor.js` e recarregue a página.
- **Tabuleiro ou personagens:** edite os arquivos `.py` e rode `python3 gerar_tabuleiro.py` (precisa de `numpy`). Ele refaz `tabuleiro.svg`, `figuras.js` e `casas.js`, que não devem ser editados à mão. Ao mudar um atalho, altere `ATALHOS` no `motor.js` e no `gerar_tabuleiro.py`.
- **Equilíbrio:** `node simular.js` joga milhares de partidas e mostra a duração.

## Situação do conteúdo
Versão atual: **0.9.2, em teste** (`VERSAO`, no `jogo.js`; aparece no rodapé e no resumo copiado). A 1.0 fica para quando o conteúdo for validado.

Aguardam validação do PED: os desafios, as cartas bônus, a lista de estratégias, as explicações das cartas e 6 cartas com texto revisado (ANS-03, ATI-12, ATI-25, CIN-07, CIN-18 e CON-01).

## Licença e direitos autorais
© 2019–2026 Juliana Carvalho de Paiva Valentim, Ney Armando Meziat-Filho, Leandro Calazans Nogueira e Felipe J. Jandre Reis.

Licença [Creative Commons Atribuição-NãoComercial-SemDerivações 4.0 Internacional (CC BY-NC-ND 4.0)](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.pt-br). O texto completo está em [LICENSE](LICENSE), e um resumo com exemplos, em [DIREITOS.md](DIREITOS.md).

## Origem
Adaptação digital do ConheceDOR (Valentim JC, Meziat-Filho NA, Nogueira LC, Reis FJ. *ConheceDOR: desenvolvimento de um jogo de tabuleiro para educação moderna em dor para pessoas com dor musculoesquelética*. BrJP. 2019;2(2):166-75. [doi:10.5935/2595-0118.20190030](https://doi.org/10.5935/2595-0118.20190030)), com as cartas do DolorÔmetro. Em relação ao jogo publicado, mudaram a arte, os atalhos, a posição de algumas casas, os nomes dos temas e as punições, que deixaram de existir.

Ícones: [Lucide](https://lucide.dev) (ISC). Fonte: Nunito Sans (OFL). Licenças em `licencas/`.
