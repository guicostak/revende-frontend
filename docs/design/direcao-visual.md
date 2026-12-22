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
   ritmo vem da alternância de faixas `<Section tone="default|tint">`, de ponta a ponta.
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
| Home | faixa `tint` de abertura (h1 display + carrossel "Eventos com mais ofertas") · vitrine em branco, **um card por evento** (grade 1/2/3) · faixa `tint` com `PaymentProtection variant="band"` |
| Card de anúncio | borda, sem sombra em repouso, sombra no hover; `EventPoster` 16:9 com selo de proximidade |
| Evento | migalha · faixa `inverse` (escura) com o evento · lista de anúncios (2/3) + coluna de proteção fixa ao rolar (1/3) |
| Entrar / criar conta | `FormCard`: formulário sobre branco; proteção numa faixa `tint` à direita (desktop), abaixo (tablet), uma linha no celular |
| Rodapé | faixa `tint`, três colunas: marca · links · proteção |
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

## Relacionados

[[principios-de-design]] · [[referencias-de-marketplace]] · [[espacamento-e-layout]] ·
[[tipografia]] · [[cor]] · [[00-mapa]]
