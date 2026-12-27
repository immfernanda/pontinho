# Pontinho online: plano

Estado: motor de regras pronto e testado. Falta confirmar as regras da casa, criar a conta do servidor e fazer a mesa.

## Regras de partida

Fonte principal: [Copag](https://www.copagloja.com.br/regras-jogos/pontinho). Em `regras.mjs`, `REGRAS` guarda os números que variam.

* Dois baralhos de 52, sem os curingas impressos. Nove cartas para cada pessoa.
* Uma carta é virada. O coringa é a carta seguinte a ela. Depois do rei vem o ás.
* Trinca: mesmo valor, naipes diferentes. Sequência: três ou mais do mesmo naipe. O ás vale antes do 2 ou depois do rei.
* Na vez: compra do monte ou a última do lixo, depois descarta uma.
* Pontos: 2 a 10 pelo número, figuras 10, ás 15, coringa 20.
* Bater fora da vez é permitido pela Copag. Descer jogos na mesa também.
* A Copag fala em três a oito pessoas. Com duas funciona nas simulações.

### A confirmar com quem joga

1. O coringa vale nos quatro naipes (Wikipédia) ou só no naipe do vira? A Copag não diz.
2. Desce jogo na mesa durante a rodada ou só mostra tudo ao bater?
3. Quem perde soma a mão inteira ou só as cartas que ficaram fora de jogo?
4. Pode pegar do lixo a qualquer hora ou só para bater?
5. Quantos coringas cabem em um jogo? O motor supõe um. Há quem só aceite coringa em sequência.

## Probabilidade

O baralho é embaralhado no servidor, com sorteio seguro e sem vício. Nada é ajustado para ajudar ninguém. Contas de `probabilidade.mjs`, duas pessoas, coringa nos quatro naipes:

| O quê | Chance |
|---|---|
| Começar sem coringa | 46,8% |
| Começar com um | 38,7% |
| Começar com dois | 12,3% |
| Uma carta exata que você quer, com uma cópia fora, estar na outra mão | 9,6% |
| A mesma, com as duas cópias fora | 18,3% |
| As duas mãos terem ao menos uma carta idêntica | 57% |
| Começar sem nenhum jogo pronto | 33% |
| Começar já batida | 0,2%, perto de 1 em 430 |

As cinco primeiras são exatas; as outras vêm de 100 mil mãos sorteadas. Entre robôs simples, metade das rodadas acaba até a 5ª vez com duas pessoas e até a 4ª com quatro. Quem começa vence 52% das vezes com duas. São robôs que não descem jogos nem batem fora da vez, então pessoas de verdade vão variar.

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

1. Regras da casa confirmadas em `REGRAS`.
2. Mesa contra o robô, sem servidor, para acertar o visual e o toque.
3. Servidor com sala, link e volta depois de queda.
4. Provocações, revanche e histórico junto do placar.
