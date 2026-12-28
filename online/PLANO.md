# Pontinho online: plano

Estado: mesa contra o robô no ar. Salas para duas pessoas e placar compartilhado no ar, na Cloudflare. Falta mesa com três ou mais.

## Regras da casa

Vêm de quem joga; a base é a [Copag](https://www.copagloja.com.br/regras-jogos/pontinho). Números que variam ficam em `REGRAS`, no `regras.mjs`.

* Dois baralhos, sem os curingas impressos. Nove cartas para cada pessoa.
* Uma pessoa embaralha, a outra corta onde quiser. Quem corta leva a carta de baixo do monte de cima; o resto é dado a partir do topo do monte de baixo, alternando. O monte de cima vai para o fundo. A cada rodada trocam. Quem corta abre a rodada (a confirmar).
* Coringa: a carta seguinte ao vira, nos dois naipes da cor oposta. Vira 5 vermelho, coringa 6 preto. São quatro. Um por jogo.
* Sequência: três ou mais do mesmo naipe. O coringa fica no meio. Na ponta, só para bater.
* Jogo louco: três cartas de mesmo valor e naipes diferentes. Com coringa, só desce para bater.
* Na vez: compra do monte. Do lixo, só se descer com aquela carta na hora, em jogo novo ou encostando.
* Quem abre a rodada pode usar o vira no lugar da compra, também para descer na hora.
* Desce quando quiser, ou segura. Dá para encostar cartas em sequência de qualquer pessoa.
* Queimar: carta de mesmo valor e de um dos três naipes do jogo louco vai em cima dele. A do naipe que falta não entra, só se descarta.
* Quem tem a carta que o coringa substitui numa sequência coloca no lugar e leva o coringa.
* Furar a vez: quem consegue bater com a carta que outra pessoa acabou de largar pega e bate, mesmo sem ser a vez. O motor aceita (`fura`); com duas pessoas a vez já é da outra, então a tela só precisa disso com três ou mais.
* Bate quem fica sem carta, com ou sem descarte. Quem perde soma a mão inteira.
* Pontos: número vale o número, figura 10, ás e coringa 15. Largar o coringa no lixo sem bater custa 30 na hora.

### Suposições a confirmar

* Na sequência, o ás entra antes do 2 ou depois do rei.
* A obrigação de descer vale para o lixo e o vira, não para o monte.
* Queimar e trocar pelo coringa valem em jogo de qualquer pessoa, também com carta do lixo.
* O coringa trocado vai para a mão, sem obrigação de usar na hora.
* A multa pode eliminar. Aí a partida acaba na hora.

## Probabilidade

O baralho é embaralhado no servidor, com sorteio seguro e sem vício. Nada é ajustado para ajudar ninguém. Contas de `probabilidade.mjs`, duas pessoas, coringa na cor oposta:

| O quê | Chance |
|---|---|
| Começar sem coringa | 69,0% |
| Começar com um | 27,3% |
| Começar com dois | 3,6% |
| Uma carta exata que você quer, com uma cópia fora, estar na outra mão | 9,6% |
| A mesma, com as duas cópias fora | 18,3% |
| As duas mãos terem ao menos uma carta idêntica | 57% |
| Começar sem nenhum jogo pronto | 52% |

As cinco primeiras são exatas; as outras vêm de mãos sorteadas. Começar já batida é raríssimo, bem menos de 1 em 1.000. Entre robôs, com as regras da casa, metade das rodadas acaba até a 8ª vez com duas pessoas e até a 6ª com quatro.

## O que aproveitar do Uno

A página oficial fala em sala com pessoas conhecidas, regras da casa e conversa durante o jogo. Daí, e do que falta nele:

* Sala por link no WhatsApp, sem cadastro. Quem abre escolhe o personagem e entra.
* Regras da casa escolhidas ao criar a sala.
* Provocações prontas no lugar de texto livre, ditas pelo personagem.
* Vez bem marcada na tela. Relógio desligado de início, porque é jogo entre gente conhecida.
* Caiu a internet: volta para o mesmo lugar com a mesma mão.

## Estrutura

* O servidor embaralha, guarda as mãos e confere cada jogada. Cada celular recebe só a própria mão e a quantidade de cartas das outras, então não dá para espiar.
* Uma sala é um objeto com estado: `{codigo, regras, pessoas, vez, fase, vira, monte, lixo, maos, rodadas}`.
* Jogadas: `entrar, comecar, comprarMonte, comprarLixo, descartar, bater, provocar`.
* O fim da rodada vira a mesma `{b, p}` do placar. Assim clarão, final, cartas, castigo e histórico já servem.

Servidor sugerido: Cloudflare Durable Objects. Cada sala é um objeto com conexão aberta, e o [plano grátis](https://developers.cloudflare.com/durable-objects/platform/pricing/) dá 100 mil pedidos por dia. O Supabase também serviria, mas [pausa projetos grátis](https://supabase.com/docs/guides/platform/free-project-pausing) com pouco uso em sete dias. A tela continua no GitHub Pages.

## Etapas

1. Mesa contra o robô, sem servidor. Feita.
2. Regras da casa e mesa com as pessoas frente a frente. Feita; ajustes conforme o uso.
3. Servidor com sala, link e volta depois de queda. Feita.
4. Provocações, revanche e histórico junto do placar. Feita.
5. Três ou mais pessoas na mesa, com furar a vez.
