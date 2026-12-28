# Pontinho

Placar em PWA para o jogo de cartas pontinho, de 2 a 10 pessoas. Uso caseiro, em celular. Interface em português do Brasil.

## Arquivos

* `index.html`: o app inteiro (HTML, CSS e JavaScript puro). Não há build nem dependências.
* `sw.js`: funcionamento sem internet. Busca na rede primeiro e usa o cache se falhar. Ao mudar a lista de arquivos, suba o número em `const C`.
* `personagens/*.webp`: personagens recortados, com fundo transparente. `lilita.woff2`: fonte dos títulos, servida daqui para funcionar sem internet.
* `manifest.webmanifest` e `icone*.png`: instalação no celular.

O site sai do GitHub Pages, branch `main`, pasta raiz: https://immfernanda.github.io/pontinho/
Os caminhos precisam ser relativos, porque o site fica em `/pontinho/`.
* `online/`: jogo de cartas em endereço próprio, `/pontinho/online/`. Contra o robô ou entre duas pessoas. `regras.mjs` tem baralho, coringa e jogos; `partida.mjs`, a rodada (o servidor usa o mesmo arquivo); `robo.mjs`, o robô; `index.html`, a mesa. `NIVEIS`, no `robo.mjs`, é a chance de o robô se distrair; `node online/niveis.mjs` mede quem bate mais. `FRASES` são as reações. Partida em andamento fica no `localStorage`, chave `pontinho_mesa`. O plano está em `online/PLANO.md`.

* `servidor/`: salas online, na Cloudflare (Worker mais um Durable Object, configurados no `wrangler.jsonc` da raiz). `casa.mjs` tem as regras de quem está online, salas, senha e convite, sem rede; `worker.mjs` só liga isso aos WebSockets. A tela conversa por `online/rede.mjs`; com `PADRAO` vazio, o jogo entre pessoas fica escondido. `placar.mjs` guarda o placar compartilhado, um objeto por código. O servidor usa os mesmos `partida.mjs` e `regras.mjs`, então mudar regra exige publicar os dois.

* `conexao.js`: placar em vários celulares, no `index.html`. `SALA` cuida do código (`localStorage.pontinho_sala`); `PLACAR` compara o aparelho com a última versão vista do servidor (`pontinho_base`), manda só o que mudou e junta o que mudou nos dois lados. Funciona sem internet e envia depois.

O servidor está no ar em https://pontinho-salas.immfernanda.workers.dev (conta da Fernanda). **O GitHub Pages não publica o servidor.** Mudou algo em `servidor/`, `online/regras.mjs` ou `online/partida.mjs`: rode `npx wrangler deploy` também, ou peça ao Claude com o conector do Cloudflare. O `wrangler.jsonc` já descreve o que está publicado; não crie outro servidor.

## Testar

`python3 -m http.server 8000` e abrir http://localhost:8000 em largura de celular (390 px).

Regras do online e salas: `node --test online/*.test.mjs servidor/*.test.mjs`. Servidor local: `npx wrangler dev --port 8787` e abrir `/online/?servidor=http://localhost:8787` (só vale em localhost). Contas de probabilidade: `node online/probabilidade.mjs`.

## Regras do jogo

* Quem bate fica com 0 na rodada. Os outros somam o que sobrou na mão.
* No jogo de cartas: nove cartas, dois baralhos, sem os coringas impressos. O coringa é o número seguinte ao vira, na cor oposta (vira 5 vermelho, coringa 6 preto).
* As regras completas da casa estão em `online/PLANO.md`. Coringa na ponta só para bater; jogo louco com coringa só para bater; quem perde soma a mão inteira.
* Quem chega ao limite (100, ajustável) está fora. Vence quem sobrar.

## Dados

Ficam no `localStorage`, chave `pontinho`: `{conf, jogos}`.

* Partida: `{id, inicio, fim, limite, jog: [ids], rodadas: [{b: quemBateu, p: {id: pontos}}], castigo}`
* Jogador: `{id, nome, cor, jeito, v, p, m, img, fora}`. `v` e `p` são os títulos ao vencer e ao perder, `m` é a mania, `img` é `p:nome` (personagem pronto) ou uma imagem em data URL.
* Cada rodada tem `k`, um identificador, para juntar marcações feitas ao mesmo tempo em celulares diferentes.
* Partida online terminada entra no histórico sozinha (`guardaPlacar`, no `online/index.html`), ligada pelo nome da pessoa.
* Totais, vencedor, cartas e conquistas são calculados das rodadas, nunca salvos.
* `normConf` e `normJogo` leem formatos antigos. Mantenha isso, para ninguém perder o histórico.

O código com `window.claude`, `db` e `assets` só vale na versão que roda dentro do Claude. No PWA ele fica inativo.

## Onde mexer no `index.html`

* `PERSO`: personagens desenhados em SVG. Cada função recebe `m`, verdadeiro quando a pessoa vai mal.
* `RECS`: quais personagens de `PERSO` são imagem recortada. Eles saltam pela borda de cima da moldura. Para somar um: arquivo em `personagens/`, linha em `RECS` e em `PERSO`, nome na lista do `sw.js`.
* `LEQUE` e `pintarInicio`: abertura, com "Quem vai jogar?". `quem.sel` guarda quem está na mesa enquanto se escolhe, e fica `null` quando há partida para continuar.
* `abrirPers`: folha que junta pessoa e personagem.
* `boneco`, `solzao` e `COROA`: personagem solto, raios e coroa, usados na folha de pontos e no final (`por('fim', ...)`).
* `clarao` e `cartinhas`: tela de raios e naipes quando alguém bate. Sai sozinha em menos de 2 segundos ou ao toque, e não aparece com movimento reduzido.
* `JEITOS`: jeitos de jogar, com títulos e manias.
* `TIPOS` e `ART`: cartas de fim de jogo e seus desenhos.
* `FRASES` e `historia`: provocações e linha da carta.
* `CASTIGOS` e `CONQ`: castigos e conquistas.
* `CORES`: cor da carta e cor do texto sobre ela.

## Preferências

* Visual lilás, coral e petróleo, sem cara de site de aposta.
* Marcar ponto tem que ser muito fácil: tocar em "Bati!", digitar e salvar, sem perguntar quem bateu.
* Sem verde neon e sem emoji.
* Teclado de números com atalhos de 10 e 15.
* Textos curtos, secos e engraçados, sem hífen.
