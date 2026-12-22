---
tags: [design, direcao, layout]
fonte: [gemini, sympla, ticketswap, dice, mercado-livre]
data: 2026-12-21
---

# Direção visual — vitrine editorial

> Superfícies brancas e faixas de ponta a ponta, título com cara de evento, e cartão só
> no que se clica. O vermelho é ação e assinatura, nunca fundo de tela.

Substitui o desenho em "ilhas" (cartões brancos sobre fundo cinza em toda tela), que fazia
o site parecer painel administrativo. A proposta veio de uma consulta ao Gemini com base em
[[referencias-de-marketplace]] e foi filtrada pelas regras de [[regras-de-negocio]].

## Princípios

1. **Faixa primeiro, cartão só no acionável.** O fundo da página é `surface` (branco). O
   tudo branco, uma faixa separada da outra por uma linha cinza clara `line` (`<Section divided>`), de ponta a ponta.
   Borda e contorno ficam para o que se clica: o card de anúncio e a linha de anúncio.
   Formulário não fica em cartão; texto de apoio não fica em cartão.
2. **Uma âncora visual por dobra.** Com foto do evento, ela domina. Sem foto — o caso
   comum — o `<EventPoster>` vira pôster tipográfico (data grande, local), nunca um
   retângulo vazio. Na faixa escura do evento, sem foto, a própria faixa é o pôster.
3. **Preço e vendedor mandam no card.** Anatomia fixa: arte · quando e onde · o quê ·
   preço · quem vende (linha própria, separada por divisor). Ver [[confianca-do-vendedor]].
4. **Vermelho é ação e assinatura.** `brand-500` no logo, no botão primário e em detalhe
   gráfico (o filete do pôster). Texto vermelho sobre claro é sempre `brand-700`.
5. **Segurança calma.** `<PaymentProtection>` aparece aberto, como faixa ou coluna de apoio,
   nunca disputando com o botão primário. Ver [[protecao-do-pagamento]].

## Tipografia

Títulos e preço em **Plus Jakarta Sans** (700/800), via `next/font` — `--font-heading`.
Corpo continua Arial. O `text-display` ganhou `letter-spacing: -0.02em`.

## Como ficou cada tela

| Tela | Composição |
| ---- | ---------- |
| Home | abertura em branco (h1 `display` com destaque em `brand-600` + selo "Compre e revenda com segurança" + carrossel "Ingressos à venda") · linha da marca · vitrine, **um card por evento** (grade 1/2/3) |
| Card de anúncio | borda, sem sombra em repouso, sombra no hover; `EventPoster` 16:9 com selo de proximidade |
| Evento | migalha · faixa `inverse` (escura) com o evento · lista de anúncios (2/3) + coluna de proteção fixa ao rolar (1/3) |
| Entrar / criar conta | `FormCard`: formulário sobre branco; proteção à direita separada por linha da marca (desktop), abaixo (tablet), uma linha no celular |
| Rodapé | escuro (`bg-ink`), no desenho da Ticketmaster: três colunas de links · marca em branco com o aviso "não é a produtora dos eventos" · faixa final com redes sociais e direitos, CNPJ e endereço |
| Header | 44px de controle no toque, 36px no desktop (`Button size="adaptive"`); "Quero vender" por extenso em todo tamanho |

## O que da proposta ficou de fora, e por quê

| Proposta | Decisão |
| -------- | ------- |
| Tokens novos (`surface-page`, `surface-subtle`, `border-card`, `badge-discount-bg`, `text-hero-desktop`, `shadow-hover`) | já existiam com outro nome: `surface`, `surface-muted`, `line`, `success/10`, `text-display`, `shadow-card`. Token duplicado é paleta paralela |
| Container de 1200px | mantido `max-w-page` (72rem); diferença invisível, troca de token sem ganho |
| Rótulos de campo em caixa alta, 12px, cinza | menos legível e diferente de todo outro formulário; `Textfield` fica |
| "Dinheiro fica retido **com a Revende**", "Devolução **garantida**" | contraria a regra de redação de [[protecao-do-pagamento]] |
| Selo de desconto em vermelho | o `% OFF` continua verde: é a convenção do Mercado Livre e não compete com o botão primário |

## Segunda rodada (2026-12-21): ajustes de detalhe

Pedido: o site ainda parecia apagado, sem foto e com cinza demais. O que entrou:

| Ajuste | Por quê |
| ------ | ------- |
| `surface-tint` (`#fdf6f7`) no lugar do `#efefef` nas faixas grandes | cinza em área grande deixa a página burocrática; o rubor é da família do `brand-500` e não compete com o botão. `surface-muted` fica para bloco de apoio, como a coluna da página do evento |
| Cartaz sem foto com nome do evento e cor por categoria | o pôster só com a data parecia bloco incompleto ao lado das fotos |
| Um card por evento na home, a oferta mais barata, com "Mais N ofertas deste evento" | três cards seguidos com a mesma foto faziam a vitrine parecer duplicada. A API agrupa (`onePerEvent`), a página do evento mostra todas |
| Controles do header em 36px no desktop | 44px numa barra de ~60px estufava o header; no toque continuam 44px |
| "Quero vender" por extenso no celular | "Vender" fugia do vocabulário; com o logo em 112px, cabe em 375px |

O que ficou de fora:

| Proposta | Decisão |
| -------- | ------- |
| Selo de proximidade só até 3 dias (tirar "Faltam 6 dias") | "Faltam 6 dias" é fato verificável, e a janela de 7 dias está em [[urgencia-honesta]]. Mudar a janela é decisão de regra, não de estilo |
| Tirar "Esqueceu a senha?" e "Continuar com Google" do Entrar | foi pedido explícito mantê-los visíveis, desabilitados com "Em breve", até os fluxos existirem |
| Tokens `poster-festival-bg`, `poster-accent-soft`, `control-h-desktop` | já existem: `brand-900`, `brand-300`, `h-9`. Token duplicado é paleta paralela |
| Altura mínima fixa no bloco de preço | o divisor do vendedor já alinha por `mt-auto`; `min-h` com valor mágico reprova no `check:tokens` |

## Carrossel de destaques (2026-12-22)

Pedido para a home ter mais vida no topo. Entrou um `<Carousel>` na faixa de abertura com
até 5 eventos (`featuredEvents()`, em `app/loaders/helpers/`):

- **Critério**: mais ofertas à venda; empate, o que acontece antes. É fato que qualquer um
  confere na página do evento. "Em destaque" sem regra pública seria selo inventado
  ([[urgencia-honesta]]) — por isso o título diz o critério.
- **Só na vitrine sem filtro**, e só com 4 eventos ou mais: com busca a pessoa já disse o
  que quer, e com poucos eventos o carrossel só repetiria a grade.
- **O preço é de um anúncio real** (o mais barato), então quem vende aparece no slide
  ([[confianca-do-vendedor]]).
- **Sem troca automática**, sem biblioteca: rolagem nativa com `scroll-snap`.
- Os eventos do carrossel continuam na grade abaixo. A grade é o catálogo; o carrossel é
  atalho. Quando o catálogo crescer, a repetição deixa de ser notada.

### Banner do carrossel (proposta do Gemini, 2026-12-22)

O slide deixou de ser um card esticado e virou banner: foto de ponta a ponta, texto na base
sobre película de `ink` (30% → 90%, só quando há foto), um banner por vez com o seguinte
espiando, contador "2 / 5". Sem foto, o cartaz da categoria com a data em marca d'água.
`EventPoster variant="backdrop"` faz os dois fundos.

| Proposta | Decisão |
| -------- | ------- |
| Botão primário em cada slide | entra. Só um slide fica à vista por vez, então a regra de um primário por tela vale na prática. O `::after` do botão cobre o banner: clicar em qualquer ponto leva ao evento, com um link só |
| Nome do evento em 24/36px | entra como token `text-title-banner`, fluido. O `text-display` continua exclusivo do `h1` |
| "Último ingresso" no banner | só quando o evento tem uma oferta e ela tem um ingresso. Com outras ofertas, seria o último *a esse preço*, e o selo leria como escassez do evento |
| Tokens `banner-scrim`, `banner-ring`, `badge-off-solid` | não entram: saem de `ink`, `on-brand/10` e `success`, que já existem |
| Alturas de 420/380px | viram `min-h-104`/`min-h-96` da escala. Mínima, não fixa: nome longo cresce em vez de vazar |
| Contador com `aria-live` | visual só (`aria-hidden`): anunciar a cada rolagem é ruído, e cada slide já se apresenta como "2 de 5" |

### Branco com linhas de separação (2026-12-22)

O `surface-tint` saiu: o rosado claro não agradou. Agora o fundo é todo branco e as faixas
se separam por uma linha fina — embaixo do header, entre as faixas (`<Section divided>`),
em cima do rodapé e ao lado do apoio do `FormCard`. A cor da linha passou por alguns
testes (abaixo); o vermelho fica para o que é ação, como o botão primário.

O carrossel passou a trocar sozinho (pedido do produto), com as salvaguardas da
WCAG 2.2.2: pausa ao passar o mouse, com foco ou toque recente, e nada de movimento com
`prefers-reduced-motion`. O botão de pausa existiu e saiu a pedido do produto (2026-12-22):
a 2.2.2 pede um controle explícito, então é uma concessão consciente, não um esquecimento. O contador "2 / 5" virou bolinhas clicáveis.

Linha de separação: testamos `brand-500` (intensa demais), `brand-100` e tracejado
`brand-200` (carregado demais). Ficou a contínua em `line`, o cinza claro das bordas — em
teste com o produto. As setas do carrossel
foram para as laterais, sobre a borda do slide (8px para fora) — mais para dentro
cobriam o texto do banner; mais para fora vazavam da tela a 1024px.

### Header, busca e rodapé (2026-12-22)

- Logo com 132px no desktop (112px no celular, onde divide a linha com os botões).
- Header mais alto (96px no desktop, `lg:min-h-24`). Com 55px e depois ~80px a barra
  parecia espremida.
- Busca, "Entrar" e "Quero vender" com 36px de altura no desktop (`Button size="adaptive"`),
  todos na mesma linha de base; a busca com largura máxima (`max-w-md`, 448px). No celular, 44px
  pelo toque.
- Placeholder que digita exemplos — `Busque "show de rock"` —, no padrão da Enjoei.
  20 exemplos, só tipos de evento — sem cidade (tem o seletor ao lado) e sem nome de
  artista ou evento, que dependeria do catálogo; parado com
  foco, com texto digitado e com `prefers-reduced-motion`.
- Navegação do carrossel: só as bolinhas (e arrastar). Testamos setas em círculo branco
  ("bolinha com seta" pesava sobre a foto) e depois barras escuras translúcidas nas
  bordas do slide; as duas saíram a pedido do produto.
- Rodapé sem links: entrar, criar conta e anunciar já estão no header. **Substituído no
  mesmo dia**: o rodapé passou a seguir o da Ticketmaster (fundo escuro, três colunas de
  links, redes sociais, dados da empresa), a pedido do produto, para ter cara de site
  oficial. É a única faixa escura além da do evento; não é dark mode.
- Header na ordem logo · busca · cidade. A cidade é um link de marca (pino e nome em
  `brand-600`, sem fundo), como o "Todos os lugares" da Sympla.

## Avaliação externa do Gemini (2026-12-22)

Aplicado:

- **Vendedor antes do preço** no `ListingCard` e no banner do carrossel — a regra 12 do
  `CLAUDE.md` já pedia; o card estava com o vendedor por último.
- **Foco de campo em `ink`**, não `brand-500`: borda vermelha num campo vazio parece erro.
- **Botão da busca `ghost`**, e sem a lupa decorativa à esquerda: dois botões vermelhos
  no header disputavam com "Quero vender".
- **Tipo de ingresso ("Inteira") em `neutral`**: o vermelho fica para ação e para fato de
  urgência ("Último ingresso").
- **Película lateral no banner** (desktop): escurece o lado do texto, a foto deixa de
  disputar com o preço.
- **Faixa do evento mais baixa no celular**: foto em `aspect-2/1` e descrição limitada a
  três linhas (o texto inteiro continua no HTML, para SEO).

Recusado:

- *Explicar a retenção do pagamento na home* — decisão do dono do produto: a home leva só
  "Compre e revenda com segurança"; a explicação mora na página do evento e na futura "Sobre".
- *"Sem taxa da plataforma no momento" sob o preço* — a taxa vai existir; seria escrever
  uma promessa com prazo de validade. Sem dado, sem tela.
- *Padronizar o card sem foto* — o pôster tipográfico é o substituto de quando o evento não
  tem imagem, não uma arte promocional.

## Relacionados

[[principios-de-design]] · [[referencias-de-marketplace]] · [[espacamento-e-layout]] ·
[[tipografia]] · [[cor]] · [[00-mapa]]
