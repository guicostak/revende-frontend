---
tags: [design, regra]
fonte: [refactoring-ui]
---

# Design tokens

Os tokens vieram do frontend anterior (`common/styles/theme.tsx`, styled-components).

**A fonte de verdade é uma só: o bloco `@theme` de `src/app/globals.css`.** É ele que
gera as classes do Tailwind, e é o único arquivo que precisa existir para o sistema
funcionar.

`src/common/styles/theme.ts` é um **espelho parcial**, só para os casos em que um valor
precisa ser lido em JS (`window.matchMedia`, `style` calculado, cor de meta tag). Em JSX
use a classe, nunca `theme.color.*`.

Regra prática: alterou um valor no `globals.css`, replique no `theme.ts` **se ele estiver
lá**. Não adicione ao `theme.ts` um token que ninguém lê em JS — foi o que fez os dois
arquivos divergirem antes (`inputBackground`, `transition.slow` viveram meses só no TS,
sem nenhum consumidor).

## Cores

| Token | Valor | Vinha de |
| ----- | ----- | -------- |
| `brand-500` | `#e82c4f` | `primaryColor` |
| `brand-600` | `#d4304e` | `darkMain` |
| `brand-50…900` | escala derivada | — |
| `ink` | `#2b2a2a` | `textColor` |
| `muted` | `#575555` | `darkGrey` |
| `surface` | `#ffffff` | `mainBackground` |
| `surface-muted` | `#efefef` | `secondBackground` |
| `line` | `rgba(0,0,0,.17)` | `borderColor` |
| `selected` | `rgba(232,44,79,.13)` | `selected` |
| `success` / `danger` / `warning` | — | novos |
| `on-brand` | `#ffffff` | novo — texto sobre fundo de cor cheia |
| `overlay` | `rgba(0,0,0,.325)` | fundo do `Modal` |

`text-white` está proibido junto com a paleta genérica: existe `text-on-brand` para que
"branco" seja um papel nomeado, e não um valor solto que o dark mode um dia teria que
caçar componente por componente.

### O que do tema antigo não virou token

Conferido contra `guicostak/revende` (`frontend/src/common/styles/theme.tsx`):

| Antigo | Valor | Por que ficou de fora |
| ------ | ----- | --------------------- |
| `lightMain` | `#ff2f55c7` | Nenhum consumidor no projeto antigo. Tom claro da marca hoje é `brand-50…400`. |
| `backgroundInput` | `rgba(128,128,128,.251)` | Nenhum consumidor no projeto antigo; viveu meses no `theme.ts` sem uso e foi removido. Input usa `surface` com borda `line`. |
| borda e sombra do `Searchbar`/`Location` | `rgb(188,187,187)`, `1px 1px rgba(188,187,187,.638)` | Mesmo papel de `line` e `shadow-soft`; um segundo cinza de borda é o que a regra de paleta combate. |
| raio do menu do `Location` | `5px` | Um raio só (`rounded-brand`) mantém a forma coerente; o menu suspenso usa o mesmo. |
| `transition: 0.7s` do `Button` | `700ms` | Passa do limite de 400ms de [[microinteracoes]] e faz o clique parecer lento. |
| tamanhos soltos (`.8rem`, `.9rem`, `1.1rem`, `1.2rem`) | — | Viraram a escala de papéis (`text-title-*`, `text-eyebrow`) e a do Tailwind (`text-xs`, `text-sm`). |

Todos voltam só se aparecer um uso real — e entram pelo `globals.css`, como qualquer
token.

### O que do projeto antigo virou token nesta rodada

Conferido em `frontend/src/common/styles/{theme,animations,GlobalStyle}.tsx` e nos
componentes `Modal`, `Button`, `Navbar` e `Searchbar`:

| Antigo | Token novo |
| ------ | ---------- |
| fundo do `Modal`, `rgba(0,0,0,.325)` | `--color-overlay` → `bg-overlay` |
| `backdrop-filter: blur(2px)` do `Modal` | `--blur-overlay` → `backdrop-blur-overlay` |
| sombra do `Modal`, `0 0 10px rgba(0,0,0,.2)` | `--shadow-overlay` → `shadow-overlay` |
| `emergeAnimation` / `disappearAnimation`, 0.4s | `--animate-fade-in` / `--animate-fade-out` e `--transition-duration-overlay` |
| `zIndex` por prop no `Modal` | `--z-index-overlay` → `z-overlay`, ao lado de `z-header` e `z-dropdown` |
| `mainFont` nos títulos | `--font-heading`, que aponta para `--font-sans` |

O diálogo ainda não existe no frontend novo; esses tokens são a base dele, e quem o criar
não precisa inventar fundo, sombra, tempo ou camada.

## Forma e profundidade

- Raio: `rounded-brand` (10px, o raio dos botões do design original) ou `rounded-full`.
- Sombra: `shadow-soft` (elemento apoiado) e `shadow-card` (elemento levantado).
- Sombra de diálogo: `shadow-overlay`, sobre `bg-overlay` com `backdrop-blur-overlay`.
- Fonte: `Arial, Helvetica, sans-serif` (`mainFont`), aplicada no `body`. Títulos usam
  `font-heading`, que hoje é a mesma família.
- Títulos por papel: `text-title-page`, `text-title-section`, `text-title-card`,
  `text-eyebrow` — cada um com tamanho, entrelinha e peso. Ver [[tipografia]].

## Movimento e camadas

Duração e empilhamento são papéis nomeados, como cor:

| Token | Classe | Valor |
| ----- | ------ | ----- |
| `--transition-duration-fast` | `duration-fast` | 150ms |
| `--transition-duration-base` | `duration-base` | 200ms |
| `--transition-duration-slow` | `duration-slow` | 300ms |
| `--transition-duration-overlay` | `duration-overlay` | 400ms |
| `--animate-fade-in` / `-out` | `animate-fade-in` / `-out` | opacidade em 400ms |
| `--animate-dropdown` | `animate-dropdown` | o mesmo fade, em 200ms, para painel suspenso |
| `--z-index-dropdown` | `z-dropdown` | 30 |
| `--z-index-header` | `z-header` | 40 |
| `--z-index-overlay` | `z-overlay` | 50 |

`duration-200` e `z-40` são reprovados pelo `check:tokens`. Número solto em `z-*` vira
disputa de quem põe o maior; papel nomeado deixa a ordem das camadas num lugar só. Quando
usar cada duração: [[microinteracoes]].

O Tailwind v4 só gera no CSS a variável de um token que alguma classe usa. Por isso
`--color-overlay` não aparece no DevTools até existir um diálogo — não é erro.

## Layout e tamanho fluido

| Token | Classe | Valor |
| ----- | ------ | ----- |
| `container-page` | `max-w-page` | `72rem` — largura máxima do conteúdo |
| `text-display` | `text-display` | `clamp(1.875rem, 1.25rem + 2.5vw, 2.5rem)` |

`max-w-page` não é digitado à mão: use `<Container>`. `text-display` é o único tamanho
fluido do sistema e por isso **não** leva `md:`/`lg:` — ver [[tipografia]].

## Breakpoints: dois, e só dois

`sm`, `xl` e `2xl` estão **desligados** no `@theme` (`--breakpoint-sm: initial`). Só
existem `md:` (≥768px) e `lg:` (≥1024px).

Não é economia de CSS: breakpoint disponível é breakpoint que alguém usa sem pensar, e o
produto passa a ter cinco layouts para manter e testar. Se um terceiro ponto de quebra
for mesmo necessário, ele volta no `globals.css` — e só lá.

## Dark mode

Não existe, e é decisão. Os tokens já são semânticos (`surface`, `ink`, `muted`,
`on-brand`, `line`), então o dia em que for preciso é redefinir esses nomes dentro de
`@media (prefers-color-scheme: dark)` e de `[data-theme="dark"]`, num bloco só.

**Não** espalhe `dark:` pelos componentes: se isso parecer necessário, é sinal de que
algum componente tem cor crua em vez de token.

## Regras

- **Nunca** use a paleta genérica do Tailwind: `bg-pink-600`, `text-gray-500`,
  `border-gray-200` estão proibidos. Eles fogem da marca e criam três cinzas diferentes
  na mesma tela.
- Valor arbitrário (`p-[13px]`, `text-[#f03]`) só com justificativa escrita no PR.
- Duração e camada só por papel: `duration-base`, `z-header`. Nunca `duration-200`, `z-40`.
- Token novo entra no `globals.css` **e** ganha uma linha aqui. No `theme.ts`, só se for
  lido em JS.
- Cor de um primitivo não se sobrescreve por `className` — vira prop (`tone`, `variant`,
  `overlay`). Ver [[componentes]].

## Armadilha do `@layer`

Regra CSS fora de `@layer` vence qualquer utilitário do Tailwind — que vive na layer
`utilities`. Um `* { margin: 0; padding: 0 }` solto zera todo `px-4` e `space-y-*` da
aplicação. Por isso o reset em `globals.css` está dentro de `@layer base`. Isso já
quebrou o layout uma vez; não tire de lá.

## Relacionados

[[cor]] · [[espacamento-e-layout]] · [[tipografia]] · [[profundidade-e-sombras]] · [[componentes]] · [[00-mapa]]

Referência de API dos tokens e componentes: `DESIGN_SYSTEM.md` na raiz.
