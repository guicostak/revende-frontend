# Revende — Frontend

Marketplace de revenda de ingressos. Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS v4.

Este arquivo é a referência de arquitetura do projeto. **Leia antes de criar ou mover
qualquer arquivo.** Ele foi derivado da arquitetura do frontend anterior
(`apps/revende/frontend`, CRA + styled-components), adaptada ao App Router.

Para qualquer tarefa de UI, **leia `DESIGN_SYSTEM.md` na raiz antes de escrever
estilo**: é o catálogo de tokens e componentes (nome, assinatura, quando usar). Este
arquivo resume a arquitetura; o `DESIGN_SYSTEM.md` é a API; `docs/design/` é o porquê.

---

## Contexto de produto — leia antes de qualquer decisão

A Revende é um marketplace **C2C**: quem vende é uma pessoa desconhecida repassando um
ingresso, não o produtor oficial do evento.

Isso não é detalhe de posicionamento, é o que o produto é. O comprador chega
**desconfiado por padrão** — cambista, ingresso falso, PIX e sumiço são a experiência de
referência dele nesse mercado. Não vendemos acesso a ingresso (o Google já faz isso):
vendemos **confiança de que a transação vai dar certo**.

Quatro regras saem daí e mandam em design e em API. Detalhe em `docs/negocio/`:

1. **Confiança do vendedor é metade do produto.** Todo lugar onde um anúncio aparece
   mostra sinal de confiança do vendedor. Nome sozinho não é sinal.
   → `docs/negocio/confianca-do-vendedor.md`
2. **Todo custo aparece antes do checkout.** Taxa que surge no fim confirma a suspeita do
   comprador. → `docs/negocio/transparencia-de-preco.md`
3. **Urgência só com fato verificável.** "Último ingresso" porque `quantity === 1`, nunca
   contador fabricado. → `docs/negocio/urgencia-honesta.md`
4. **Segurança se argumenta só com a proteção do pagamento**, via `<PaymentProtection>`.
   Nada de número de usuários, depoimento ou selo. → `docs/negocio/protecao-do-pagamento.md`

Consequência de referência: a Sympla pode ignorar a regra 1 porque quem vende lá é o
produtor oficial — a plataforma empresta a própria reputação. Nós não podemos. Copiar a
interface da Sympla sem isso é copiar a solução de um problema que não é o nosso.
→ `docs/design/referencias-de-marketplace.md`

---

## Base de conhecimento — rede Obsidian em `docs/`

`docs/` é um vault do Obsidian com as regras detalhadas do projeto: arquitetura, design e
SEO. Este arquivo é o resumo operacional; a rede é o aprofundamento e o *porquê*.

**Entrada: [`docs/00-mapa.md`](docs/00-mapa.md).**

Antes de trabalhar, leia as notas da linha correspondente:

| Vou fazer... | Leia |
| ------------ | ---- |
| Qualquer estilo ou componente | **`DESIGN_SYSTEM.md`** (raiz) — sempre, antes de tudo |
| Qualquer coisa que o usuário vê | `negocio/regras-de-negocio.md` |
| Uma tela / componente novo | `design/principios-de-design.md`, `design/heuristicas-ux.md` |
| Vitrine, card de oferta, preço | `design/referencias-de-marketplace.md` (Sympla, OLX, Mercado Livre) |
| Composição de página, fundo, quando usar cartão | `design/direcao-visual.md` |
| Uma rota nova | `seo/principios-de-seo.md`, `arquitetura/rotas-e-navegacao.md` |
| Um hook / service | `arquitetura/camadas.md`, `arquitetura/hooks.md`, `arquitetura/services-e-http.md` |
| Mexer em cor, espaço, tipografia | `design/design-tokens.md` + a nota específica |
| Metadata, schema, indexação | `seo/metadata-e-titles.md`, `seo/dados-estruturados.md`, `seo/indexacao-e-crawl.md` |
| Fechar uma tarefa | `design/checklist-de-design.md` **e** `seo/checklist-seo.md` |

As notas se referenciam por `[[wikilink]]`. `docs/skills/skills-de-referencia.md` registra
de qual skill externa cada regra veio.

**Ao criar uma regra nova**: ela vira uma nota em `docs/`, e só um resumo de uma linha
entra aqui. Regra sem nota vira folclore.

---

## Comandos

```bash
npm run dev            # servidor de desenvolvimento (http://localhost:3000)
npm run build          # build de produção (roda typecheck)
npm run start          # sobe o build de produção
npm run lint           # ESLint (next/core-web-vitals + next/typescript)
npm run typecheck      # tsc --noEmit — rode sempre antes de finalizar uma tarefa
npm test               # testes unitários (Vitest)
npm run test:watch     # testes em modo watch
npm run test:coverage  # cobertura em lcov (o que o SonarCloud consome)
npm run check:tokens   # guarda dos tokens do design system
npm run check:bundle   # orçamento do JS compartilhado (precisa de build antes)
```

Antes de abrir PR, o mínimo é `npm run typecheck && npm run lint && npm test &&
npm run check:tokens`. A pipeline roda exatamente isso, e mais.

A API (backend Spring) roda em `http://localhost:8080`. A URL vem de
`NEXT_PUBLIC_API_URL` em `.env.local`. Para ter vitrine com dados, suba o backend com o
perfil `local` (dados de exemplo) — ver o README do `revende-backend`.

---

## Fluxo de trabalho — vale para todo prompt

1. **Antes de escrever**: leia as notas da tabela de "Base de conhecimento" para o tipo de tarefa,
   e procure o que já existe — primitivo em `DESIGN_SYSTEM.md`, hook em `src/hooks/`,
   função em `common/utils/`. Criar o que já existe é o erro mais caro deste repositório.
2. **Onde cada coisa mora**:

   | É... | Vai em |
   | ---- | ------ |
   | Marcação de uma página | `app/<rota>/page.tsx` |
   | Estado, submit e navegação de uma página | `app/<rota>/hooks/use<Nome>Hook.ts` |
   | Regra pura de uma tela (validação, filtro, tradução de erro) | `helpers/` ao lado de quem usa |
   | Carga de dados de Server Component | `app/<rota>/loaders/` |
   | Função pura usada em mais de um lugar | `common/utils/` |
   | Hook usado por mais de uma página | `src/hooks/` |
   | Chamada à API | `services/` (endpoint em `config/apiConfig.ts`) |
   | Texto de regra de negócio exibido (ex.: proteção do pagamento) | o componente de domínio, num lugar só |

3. **Testes**: toda regra pura (`helpers/`, `loaders/`, `utils/`) e todo componente com
   comportamento ganham teste ao lado — `index.test.tsx` ou `<nome>.test.ts`. Teste o que
   a pessoa percebe (papel e nome acessível), não a classe; a exceção é quando a classe é
   o contrato (ex.: "só aparece no celular"). O jsdom não aplica CSS: rótulos
   responsivos (`md:hidden`) entram todos juntos no nome acessível.
4. **Definição de pronto**, nesta ordem:
   1. `npm run typecheck && npm run lint && npm test && npm run check:tokens`.
   2. Mexeu em UI: verifique no browser em 375, 768 e 1280, pelo dev server.
   3. Mexeu em dependência, configuração, rota ou metadata: `npm run build && npm run
      check:bundle`. **Pare o dev server antes** — build e dev dividem a pasta `.next/`,
      e o dev passa a responder 500 até ser reiniciado.
   4. Regra nova vira nota em `docs/` e uma linha aqui; componente novo entra no
      `DESIGN_SYSTEM.md`.
5. **Git**: commit e push só quando pedido. Mensagem em português, verbo no presente da
   3ª pessoa ("Corrige…", "Refaz…", "Documenta…"), título curto, corpo com o porquê.
   `#deployuat` na mensagem publica em homologação — só com pedido explícito.
6. **Sem dado, sem tela**: não invente campo que a API não devolve, nem escreva na
   interface uma promessa que o produto ainda não cumpre. Reserve o lugar e registre em
   "Pendências conhecidas".

---

## Estrutura de pastas

```
src/
├── app/                     # Rotas (App Router). Só composição de UI.
│   ├── layout.tsx           # Shell + metadata raiz + JSON-LD global
│   ├── globals.css          # Reset + design tokens (@theme do Tailwind)
│   ├── robots.ts            # robots.txt
│   ├── sitemap.ts           # sitemap.xml dinâmico (lê eventos da API)
│   ├── api/cidades/route.ts # municípios do IBGE, enxutos e cacheados para o navegador
│   ├── api/cidades/mais-proxima/route.ts # município de uma posição (POST), sem terceiros
│   ├── not-found.tsx        # 404
│   ├── page.tsx             # Home (server)
│   ├── loaders/             # Carga de dados da Home (equivalente server do hook)
│   ├── login/{page.tsx,layout.tsx,hooks/}
│   ├── cadastro/{page.tsx,layout.tsx,hooks/}
│   ├── anunciar/{page.tsx,layout.tsx,hooks/}
│   ├── meus-anuncios/{page.tsx,layout.tsx,hooks/}
│   └── evento/[id]/{page.tsx,loaders/}   # server + generateMetadata + JSON-LD
│
├── components/
│   ├── ui/                  # Primitivos: Button, Field, Checkbox, Card, Badge, Avatar, Container,
│   │                        #   Heading, Eyebrow, TextLink, FormCard, Icon,
│   │                        #   Popover, SegmentedControl, Price, Logo, Section, ScrollRow...
│   ├── layout/              # Navbar, AccountMenu, Footer
│   ├── seo/                 # JsonLd
│   ├── trust/               # PaymentProtection (único argumento de segurança)
│   ├── auth/                # AuthModal(+Provider), LoginForm, RegisterForm,
│   │                        #   GoogleSignInButton, ForgotPasswordButton (ainda sem fluxo)
│   └── listing/             # Domínio: ListingCard, ListingRow, SellerLine, LocalEData, EventPoster,
│                            #   QuantityHint, BuyButton, ListingSearchField,
│                            #   CityPicker, CidadeField, CategoriaCard
│
├── services/                # Camada de acesso à API — ÚNICO lugar com `fetch`
│   ├── httpClient.ts        # fetch + token + JSON + ApiError
│   ├── authService.ts
│   ├── eventService.ts
│   ├── listingService.ts
│   ├── categoriaService.ts  # lista curada de categorias
│   └── localidadeService.ts # municípios do IBGE (fonte pública, via `fetchJson`)
│
├── hooks/                   # Hooks reutilizáveis (useAsync, useForm, useRequireAuth)
├── context/                 # React Context (AuthContext)
├── config/                  # env.ts, apiConfig.ts (endpoints, storage keys), seo.ts
├── types/                   # DTOs e tipos de domínio (auth, event, listing)
└── common/
    ├── styles/              # theme.ts (tokens em TS), mediaScreens.ts
    ├── constants/           # ROUTES, labels de domínio
    └── utils/               # format.ts, storage.ts, cn.ts, seo.ts, jsonLd.ts

DESIGN_SYSTEM.md             # catálogo de tokens e componentes — leia antes de estilizar
docs/                        # vault Obsidian — regras detalhadas (ver seção acima)
├── 00-mapa.md               # entrada da rede
├── negocio/                 # regras que mandam em design e API
├── arquitetura/  design/  seo/  skills/
```

---

## Regras de arquitetura

### 1. Camadas — a direção da dependência é sempre para baixo

```
app/ (páginas)  →  components/  →  hooks/  →  services/  →  config/ + types/
```

- **Página** (`app/**/page.tsx`): só monta a UI. Sem `fetch`, sem regra de negócio,
  sem `useState` de fluxo. Deve ser legível de cima a baixo como uma árvore de JSX.
- **Hook** (`app/**/hooks/useXHook.ts`): todo o estado, validação, orquestração e
  navegação da página. É onde a lógica mora.
- **Service** (`services/*.ts`): fala com a API. Recebe e devolve tipos de `types/`.
- **Nunca** chame `fetch` fora de `services/httpClient.ts`. Fonte pública fora da API (IBGE) usa
  `fetchJson` do mesmo arquivo, com a URL em `EXTERNAL_ENDPOINTS`, e chega ao navegador por
  uma rota de `app/api/` — nunca o navegador direto na fonte.
- **Nunca** monte URL de API na mão — use `API_ENDPOINTS` em `config/apiConfig.ts`.
- **Nunca** escreva um path de rota literal (`"/login"`) — use `ROUTES` em
  `common/constants/routes.ts`. Vitrine filtrada: `ROUTES.search({ query, city })`, com
  os nomes de parâmetro de `SEARCH_PARAMS` (`q`, `cidade`, `categoria`).

### 2. Padrão "componente + hook" (herdado do projeto antigo)

Cada página ou componente com lógica ganha uma pasta com o hook ao lado:

```
app/login/
├── page.tsx                  # marcação
└── hooks/useLoginHook.ts     # estado + submit + navegação
```

O nome do hook segue `use<Nome>Hook`. Se o hook passar a ser usado por mais de uma
página, promova para `src/hooks/`.

Funções puras de uma tela ou componente — validação, filtro, tradução de erro — vão em
uma subpasta `helpers/` ao lado, com teste (mesma convenção do projeto antigo). O hook
chama o helper; assim a regra é testada sem renderizar nada.

> `app/**/hooks/` não vira rota: no App Router só `page.tsx` / `route.ts` criam rotas.

### 3. Componentes

- Um componente por pasta, com `index.tsx`: `components/ui/Button/index.tsx`.
- Cada grupo (`ui`, `layout`, `listing`) tem um `index.ts` de barril — importe por ele:
  `import { Button, Card } from '@/components/ui'`.
- **Exports nomeados**, não `default` (exceto `page.tsx` / `layout.tsx`, que o Next exige).
- `ui/` não conhece domínio. Nada de `ListingDto` dentro de `components/ui/`.
- Componente de domínio vai em `components/<domínio>/`.

### 4. Server vs Client Components

- O padrão é Server Component. Só marque `'use client'` quando houver estado, efeito,
  evento de DOM ou context.
- Páginas que chamam hooks de dados são client (`'use client'` no topo).
- Todo hook em `src/hooks/` e todo componente de `ui/` que usa hook já é `'use client'`.

### 5. Estado assíncrono

Use `useAsync` (`src/hooks/useAsync.ts`) em vez de repetir `useState` de
`data/loading/error`:

```ts
const fetchListings = useCallback(() => listingService.list(), []);
const { data, loading, error, reload } = useAsync(fetchListings, { initialData: [] });
```

O `fetcher` **precisa** estar em `useCallback`, senão a busca dispara a cada render.

### 6. Erros

- `httpClient` lança `ApiError` com `status`.
- Nos hooks, capture com `toErrorMessage(err, 'mensagem padrão')` e guarde uma string
  em `error`.
- Na página, renderize com `<Alert>{error}</Alert>`.

### 7. Autenticação

- Sessão em `context/AuthContext.tsx` (`useAuth()`), persistida em `localStorage`
  pelas chaves de `STORAGE_KEYS`.
- Token é injetado automaticamente pelo `httpClient`. Não passe `Authorization` na mão.
- Página protegida usa `useRequireAuth()` e renderiza `<PageLoader />` enquanto
  `checking` for `true`. Sem sessão, vai para `ROUTES.loginTo(página)`, e o login volta
  para ela (`?destino=`, conferido por `safeRedirectPath` — nada de mandar para fora).
  Quem clicou em "Sair" vai para a home.
- **Manter conectado** (decisão de 2026-12-22), desmarcado por padrão. Marcado: 30 dias
  desde o último uso. Desmarcado: a sessão acaba ao fechar o navegador — um cookie sem
  validade marca o navegador aberto, e sessão sem ele é descartada e revogada ao voltar
  (`session.discardIfBrowserWasClosed`). No servidor, a desmarcada vence em 1 dia sem uso.
- "Sair" revoga a sessão no servidor (`POST /api/auth/logout`), não só apaga daqui.
- `localStorage` só via `common/utils/storage.ts` (o servidor não tem `window`).
- **Entrar e criar conta são modal**, não tela: `useAuthModal().openAuthModal(...)`.
  `/login` e `/cadastro` ficam como reserva. → `docs/design/heuristicas-ux.md`

---

## Design system

Catálogo completo em `DESIGN_SYSTEM.md`. O resumo:

A identidade visual veio do projeto antigo (`common/styles/theme.tsx`). **A fonte de
verdade é uma só**: o bloco `@theme` de `src/app/globals.css`, que gera as classes do
Tailwind.

`src/common/styles/theme.ts` é um espelho **parcial**, só para valores que precisem ser
lidos em JS (`window.matchMedia`, `style` calculado). Em JSX use a classe, nunca
`theme.color.*`. Token novo entra no `globals.css`; no `theme.ts`, só se for lido em JS.

### Cores

| Token             | Valor       | Origem no projeto antigo |
| ----------------- | ----------- | ------------------------ |
| `brand-500`       | `#e82c4f`   | `primaryColor`           |
| `brand-600`       | `#d4304e`   | `darkMain`               |
| `brand-50…900`    | escala      | derivada do `#e82c4f`    |
| `ink`             | `#2b2a2a`   | `textColor`              |
| `muted`           | `#575555`   | `darkGrey`               |
| `surface`         | `#ffffff`   | `mainBackground`         |
| `surface-muted`   | `#efefef`   | `secondBackground`       |
| `line`            | `rgba(0,0,0,.17)` | `borderColor`      |
| `selected`        | `rgba(232,44,79,.13)` | `selected`     |
| `success` / `danger` / `warning` | — | novos                  |
| `on-brand`        | `#ffffff`   | novo — texto sobre cor cheia |
| `on-ink-muted` / `line-inverse` | branco a 72% / 15% | novo — texto e linha do rodapé escuro |
| `overlay`         | `rgba(0,0,0,.325)` | fundo do `Modal`   |

Use `bg-brand-500`, `text-ink`, `text-muted`, `border-line`. **Não** use as paletas
genéricas do Tailwind (`bg-pink-600`, `text-gray-500`) — elas fogem da marca. `text-white`
também não: existe `text-on-brand`.

### Outros tokens

- Raio: `rounded-brand` (10px, o raio dos botões do design antigo) ou `rounded-full`.
- Sombra: `shadow-soft`, `shadow-card`; diálogo usa `shadow-overlay` + `backdrop-blur-overlay`.
- Fonte: corpo em `Arial, Helvetica, sans-serif` (`mainFont` do projeto antigo); títulos e
  preço em Plus Jakarta Sans via `font-heading` (`next/font`, no layout raiz).
- Títulos por **papel**: `text-title-page`, `-section`, `-card`, `text-eyebrow` — o token
  carrega tamanho, entrelinha e peso. Na prática: `<Heading>` e `<Eyebrow>`.
- Movimento por papel: `duration-fast` (150), `-base` (200), `-slow` (300), `-overlay`
  (400); `animate-fade-in`/`-out`. Camadas: `z-dropdown`, `z-header`, `z-overlay`.
  `duration-200` e `z-40` reprovam no `check:tokens`.
- Largura da página: `max-w-page` (72rem) — na prática, via `<Container>`.
- Hero: `text-display`, único tamanho fluido (`clamp`, 30→40px). Não leva `md:`/`lg:`.
- Logo: `public/img/logos/logo.png`, sempre via `<Logo />` — nunca `<img>` direto.
- **Sem dark mode**, por decisão. Tokens já são semânticos; ver `DESIGN_SYSTEM.md` §1.

### Breakpoints

`mediaScreens.ts` do projeto antigo (mobile <768, tablet 768–1023, desktop ≥1024) está
mapeado nos prefixos do Tailwind:

| Antigo  | Tailwind         |
| ------- | ---------------- |
| mobile  | (sem prefixo)    |
| tablet  | `md:` (≥768px)   |
| desktop | `lg:` (≥1024px)  |

Escreva mobile-first. `common/styles/mediaScreens.ts` existe para quando a media query
precisa ser lida em JS (`window.matchMedia`).

**`sm:`, `xl:` e `2xl:` estão desligados** no `globals.css`. Dois pontos de quebra bastam;
breakpoint disponível é breakpoint que alguém usa sem pensar.

---

## Regras de design

O detalhe está em `docs/design/`. O essencial, que vale para todo PR:

0. **Faixa, não ilha.** Página se monta com `<Section>` de ponta a ponta sobre fundo
   branco; cartão só no que se clica (anúncio). Formulário e texto de apoio ficam abertos.
   → `docs/design/direcao-visual.md`
1. **Só tokens.** Nada de `bg-gray-100`, `text-pink-600` ou `p-[13px]`. Paleta da marca,
   escala de espaçamento 4/8/16/24/32/48/64, `rounded-brand`, `shadow-soft`/`shadow-card`.
2. **Hierarquia com duas alavancas** — tamanho, peso, cor. As três só no elemento mais
   importante da tela. Um botão primário por tela.
3. **Espaço entre grupos maior que dentro do grupo.** Em dúvida, use o valor maior da escala.
4. **Os quatro estados existem**: carregando, erro, vazio, com conteúdo — e vazio ≠ erro.
   Use `<PageLoader>`, `<Alert>`, `<EmptyState>`.
5. **Ação assíncrona** desabilita o gatilho e troca o rótulo ("Publicando...").
6. **Acessibilidade não é opcional**: todo input com label (use `<Textfield>`), contraste
   4.5:1, foco visível, tudo alcançável por Tab, cor nunca sozinha carregando informação.
   Título via `<Heading>`: a tag vem da semântica, o tamanho da prop `size`.
7. **Reuse o primitivo** em vez de recriar a marcação. Variação vira **prop** (`tone`,
   `variant`, `overlay`), nunca `className` sobrescrevendo cor ou fundo — `cn()` só
   concatena, e quem vence passaria a depender da ordem do CSS gerado. Link de texto é
   `<TextLink>`; tela de formulário único é `<FormCard>`.
8. **Mobile-first**, sem scroll horizontal em 375px, alvo de toque ≥44px — é o tamanho
   padrão do `<Button>` (`md`). `sm` (36px) só em contexto denso de desktop.
9. **Copy**: botão diz o resultado ("Publicar anúncio"), não o mecanismo ("Enviar").
   Vocabulário fixo — *anúncio*, *evento*, *entrar*.

### Vitrine, oferta e preço

Vindo do levantamento em Sympla, Ingresso.com, OLX e Mercado Livre:

10. **Preço usa `<Price>`**, nunca marcação solta. A ordem é original riscado em cima,
    atual grande embaixo, `% OFF` em destaque — é a convenção que o comprador brasileiro
    já lê. Taxa, quando existir, entra dentro do mesmo componente.
11. **Data e cidade em todo card de anúncio.** Ingresso se decide por o quê, quando e
    onde; esconder um dos três força um clique inútil. Use `<LocalEData>` (pino e
    calendário), a mesma linha em todo lugar.
12. **Vendedor tem linha própria** — use `<SellerLine>`. É o que se avalia antes do preço.
13. **Escassez vem de `quantity` e `event.date`** — use `<QuantityHint>` e
    `eventProximityLabel()`. Nada de contador inventado.

Checklist completo: `docs/design/checklist-de-design.md`.
Contexto criativo: `docs/design/referencias-de-marketplace.md`.

---

## Regras de SEO

O detalhe está em `docs/seo/`. As páginas que precisam ranquear são `/` e `/evento/[id]`.

1. **O conteúdo tem que existir no HTML sem JavaScript.** Crawler de IA não roda JS, e o
   Googlebot renderiza com atraso. Página que precisa ranquear é Server Component; só a
   parte interativa é `'use client'`.
2. **Uma intenção de busca, uma URL.** Nada de duas rotas disputando a mesma busca.
3. **`title` e `description` únicos por página.** 50–60 e 150–160 caracteres, palavra-chave
   no começo do título. Página client não exporta `metadata` — crie um `layout.tsx` server
   ao lado ou converta a página.
4. **Um `<h1>` por página**, sem pular nível de heading. Heading é semântica, não tamanho.
5. **Rota de sessão** (`/anunciar`, `/meus-anuncios`) leva `robots: { index: false }`.
6. **`next/image` sempre**, com `alt` descritivo, `sizes` correto e `priority` acima da dobra.
7. **JSON-LD `Event` + `Offer`** na página do evento — e todo dado do schema tem que estar
   visível na página.
8. **URL** em minúsculas, com hífen, em português, declarada em `ROUTES`.

Checklist completo: `docs/seo/checklist-seo.md`.

---

## Convenções de código

- **Idioma — domínio em português, mecanismo em inglês** (decisão registrada na ADR-0006
  do `revende-backend`; detalhe em `docs/arquitetura/convencoes-de-codigo.md`). Tipo,
  componente, service, hook e função **de domínio** em português, sem acento: `Cidade`,
  `CidadeField`, `localidadeService`, `buscarCidades`. Primitivo de UI, infraestrutura e
  papel técnico em inglês: `Button`, `Autocompletefield`, `httpClient`, `use…Hook`,
  `handle…`. Texto de interface, comentários e mensagens de erro, em português. Sem renomeação
  em massa: o que já existe em inglês (`Listing…`, `Event…`) fica, e só muda junto com o
  backend quando aquele agregado for remodelado.
- **Imports**: sempre com o alias `@/` (`@/services`, `@/components/ui`). Nada de `../../`.
- Ordem: libs externas → `@/` → relativos.
- **Tipos**: sem `any`. Use `unknown` + narrowing. `import type` para tipos.
- **Nomenclatura**: componentes `PascalCase`; hooks `use<Nome>Hook`; services
  `<domínio>Service`; constantes `SCREAMING_SNAKE_CASE`; arquivos de componente
  sempre `index.tsx` dentro da pasta do componente.
- **Comentários**: explicam *por quê*, não *o quê*. JSDoc curto em funções exportadas
  de `services/`, `hooks/` e `utils/`.
- **Acessibilidade**: todo input usa `<Textfield>` (que já liga `label` ao `id`);
  botão só de ícone precisa de `aria-label`.
- **Imagens**: `next/image`. Hosts externos precisam estar em `next.config.ts`.

---

## Ao adicionar uma feature

1. Tipos do domínio em `src/types/`.
2. Endpoints em `config/apiConfig.ts` e métodos no service correspondente.
3. Rota nova em `common/constants/routes.ts`.
4. `app/<rota>/page.tsx` + `app/<rota>/hooks/use<Nome>Hook.ts`.
5. Componentes reutilizáveis em `components/ui/`; de domínio em `components/<domínio>/`.
6. `metadata` da rota (ou `layout.tsx` server, se a página for client).
7. Passe pelos três checklists: `DESIGN_SYSTEM.md` §7, `docs/design/checklist-de-design.md`
   e `docs/seo/checklist-seo.md`.
8. Feche pela **definição de pronto** do "Fluxo de trabalho" (checks, browser, build).

---

## Pipeline

`.github/workflows/ci.yml` roda em push e PR na `main`. Espelha a estrutura do
`revende-backend`, adaptada ao stack Node:

| Estágio | O que faz |
| ------- | --------- |
| Validação | `tsc`, ESLint, guarda dos tokens, actionlint |
| Build | `next build` + orçamento do JS compartilhado |
| Testes e cobertura | Vitest com lcov, resumo no painel |
| Segurança | CodeQL (`javascript-typescript`) |
| Quality gate | SonarCloud, projeto `guicostak_revende-frontend` |
| Resumo | painel final; reprova se qualquer estágio falhou |
| Homologação | imagem Docker publicada no Nexus |
| Pré-visualização | URL própria na Vercel, a cada PR |
| Produção | `revende.net` na Vercel, a cada push verde na `main` |

Duas guardas são próprias deste projeto e ficam em `scripts/`:

- **`check-design-tokens.mjs`** — reprova paleta genérica do Tailwind, `text-white`,
  medida ou cor mágica (`p-[13px]`, `text-[#f03]`), duração e camada com número solto
  (`duration-200`, `z-40`) e breakpoint desligado (`sm:`, `xl:`, `2xl:`). É o
  `DESIGN_SYSTEM.md` §7 deixando de depender de memória.
- **`check-bundle-budget.mjs`** — mede o First Load JS compartilhado em gzip e reprova
  acima de **120 KB** (hoje em 103 KB). Subir o teto é decisão explícita, editando a
  constante com justificativa.

### Publicação em homologação

Sai **sob demanda**: só quando a mensagem do commit em `main` contém `#deployuat`, ou
por disparo manual. Publica uma imagem Docker no Nexus, com as tags `<sha>` e
`homologacao`.

O `next.config.ts` usa `output: 'standalone'` — é o que permite a imagem enxuta com o
servidor Node que `/` e `/evento/[id]` precisam (as duas são rotas dinâmicas; export
estático não serviria).

**`NEXT_PUBLIC_*` é inlinado em tempo de build, não lido em runtime.** A imagem de
homologação embute a URL da API de homologação e **não** pode ser promovida para
produção — cada ambiente tem sua imagem, ainda que do mesmo commit.

O Nexus sobe com `docker compose -f infra/nexus/docker-compose.yml up -d`. A
configuração dos repositórios, do realm Docker e das variáveis da pipeline está em
[`infra/nexus/README.md`](infra/nexus/README.md).

### Produção — Vercel, em `revende.net`

Produção é GitOps: **o estado do `main` é o estado do site**. Todo push verde na
`main` publica, e todo PR ganha uma URL de pré-visualização — ambos depois do estágio
`resumo`, ou seja, só com validação, build, testes, CodeQL e quality gate passando.

O deploy automático da própria Vercel está **desligado** em `vercel.json`
(`git.deploymentEnabled: false`). Sem isso haveria um segundo caminho até o domínio
que não passa pela pipeline.

`next.config.ts` liga `output: 'standalone'` só fora da Vercel: `standalone` serve à
imagem Docker do Nexus; a Vercel empacota pela Build Output API e não usa a pasta.

**A Vercel recusa build com Next.js vulnerável.** O primeiro deploy falhou por isso
(o projeto estava em 15.1.6); hoje está em 15.5.24. Manter o Next atualizado é
requisito de publicação, não só higiene — ver `infra/vercel/README.md` §7.

Segredos (`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`), variáveis de
ambiente e os registros de DNS estão em
[`infra/vercel/README.md`](infra/vercel/README.md). Sem os segredos os dois jobs
pulam com explicação no painel, como já faz a guarda do Nexus.

## Pendências conhecidas

### Bloqueado por campo que a API ainda não devolve

São as regras 1 a 3 de `docs/negocio/` que ainda não têm dado para existir. O layout já
reserva o lugar de cada uma:

1. `sellerRating`, `sellerSalesCount`, `sellerSince` → sinal de confiança dentro de
   `<SellerLine>` (o lugar já está marcado com TODO no componente)
2. `serviceFee`, `totalPrice` → taxa dentro do `<Price>`, e no `Offer` do JSON-LD
3. Recência ("publicado há 2 dias"): a API já devolve `createdAt` no anúncio; falta só
   exibir.

### Produto

- **Páginas institucionais**: o rodapé (desenho da Ticketmaster, decisão de 2026-12-22)
  já aponta para ajuda, como funciona, quem somos, trabalhe com a gente, termos de uso e
  as políticas de compra, cookies e privacidade (`ROUTES`). Nenhuma existe: dão 404 até
  serem escritas. Com os termos e a privacidade, o cadastro ganha "Ao criar sua conta,
  você concorda com os Termos de Uso e a Política de Privacidade." acima do botão.
- **Razão social, CNPJ, endereço e redes sociais**: em `config/institucional.ts`, **de
  exemplo**. Enquanto `DADOS_INSTITUCIONAIS_SAO_EXEMPLO` for `true`, o rodapé só os mostra
  fora de produção — CNPJ inventado no site publicado é informação falsa ao consumidor.
- **Telefone**: saiu do cadastro (fricção). A API aceita; volta quando for usado — no
  anúncio ou no perfil de quem vende.
- **Cidade é texto, sem tabela** (decisão de 2026-12-22): o backend guarda só o nome, e a
  padronização é do front — `CidadeField` só aceita município do IBGE. Se o IBGE estiver
  fora, o texto passa como digitado. A UF não é guardada, e há 232 nomes repetidos entre estados.
- **Categoria**: uma por evento, escolhida da lista de `GET /api/categorias`; o evento
  envia o slug em `categoria`. Lista revista em 2026-12-22 contra Sympla, Eventim e
  Ingresso.com (V8 do backend; critério na nota `Categoria` de lá): Shows, Festivais,
  Esportes, Festas, Teatro e espetáculos, Stand-up, Infantil e família. A home tem a
  fileira "Explore por categoria" (`ScrollRow` + `CategoriaCard`, como as coleções da
  Sympla), que filtra a vitrine por `?categoria=<slug>` — a API filtra pela chave do evento,
  não pelo texto. Foto e frase de cada categoria são escolhidas à mão
  (`CategoriaCard/helpers/apresentacao.ts`); categoria nova sem elas sai com o fundo da marca.
  Categoria sem anúncio aparece do mesmo jeito e leva a uma vitrine vazia — falta a API
  dizer quantos eventos cada uma tem.
- **Quem vende não cria evento** (decisão de 2026-12-22): o `/anunciar` só oferece os eventos
  do catálogo, e o catálogo é nosso. Evento que falta não tem pedido nem tela ainda. A API
  ainda aceita `POST /api/events` de qualquer conta (RN-010 no backend).
- **Plataforma do ingresso** (decisão de 2026-12-22): todo evento diz onde o ingresso foi
  emitido (`parceiro` no evento). Plataforma fora da lista de parceiros não tem revenda — sem
  ela a garantia não confere a troca de titular. No `/anunciar`, evento sem plataforma que
  aceite revenda (`aceitaAnuncio: false`) é avisado ao ser escolhido e trava o envio
  (`helpers/plataformaDoEvento.ts`). Na tela é "Ingresso emitido pela Sympla", nunca
  "parceira". Regras por plataforma: nota `Parceiros e transferência do ingresso` do backend.
- **Cidade da vitrine**: `CityPicker` no header, como na Sympla. A cidade é escolha da
  pessoa (decisão de 2026-12-22): o site **não** pede a localização sozinho — o pedido do
  navegador logo na chegada piorava a primeira impressão. Ela fica no botão "Usar minha
  localização" do seletor; `/api/cidades/mais-proxima` acha o município no nosso servidor
  (base pública de coordenadas), sem mandar a posição a terceiros, e só filtra se houver
  ingresso naquela cidade. A escolha fica em `STORAGE_KEYS.cidadePreferida`.
- **Sessão e login** (revisão de 2026-12-22): a API bloqueia 15 minutos depois de 5 senhas
  erradas para o mesmo e-mail e o mesmo IP — 429, "Muitas tentativas de entrar. Tente
  novamente mais tarde.", sem dizer quanto falta. A contagem fica no banco. O access token
  continua valendo até 1h depois de sair.
- **Conta bloqueada** (`status = BLOCKED` no backend): nada no sistema bloqueia uma conta
  hoje — não há motivo definido, tela de moderação nem quem decida; só dá para mudar
  direto no banco. Conta assim recebe a mesma mensagem de senha errada. Fica para quando
  houver moderação (fraude, denúncia).
- **Recuperação de senha**: o backend já tem `POST /api/auth/forgot-password` e
  `/reset-password` (branch `feat/recuperacao-de-senha`). Faltam as telas
  `/esqueci-senha` e `/redefinir-senha`; o botão no login está desabilitado, "Em breve".
- **Entrar com Google**: botão visível e desabilitado. Falta OAuth no backend.
- **Página "Sobre"**: vai receber a explicação da proteção do pagamento
  (`PaymentProtection variant="band"`), que saiu da home para ela ficar enxuta.

- O botão "Comprar" na página do evento ainda não tem fluxo de checkout.
- Sem barra fixa de compra no mobile na página do evento.
- Quando o catálogo crescer: `/eventos/[cidade]` e `/eventos/[categoria]`. O filtro da
  home já é feito pela API (`listingService.list({ q, city })`).
- **Paginação na tela**: a API pagina (24 por página, até 60), mas a home mostra só a
  primeira página, e `/anunciar` e `/meus-anuncios` pedem até 60 itens.

### Backend em produção

O backend de testes roda no **Render** (`https://revende-backend.onrender.com`), com o
Postgres no **Neon**, os dois no plano gratuito, desde 2026-12-22. É o valor de
`NEXT_PUBLIC_API_URL` na Vercel, em Production e Preview. Configuração e porquês no
backend: `render.yaml` e `docs/Arquitetura/Implantação no Render.md`.

- **Dorme depois de 15 minutos sem requisição.** A primeira visita seguinte espera o Spring
  subir (1 a 2 minutos), e nesse intervalo a home mostra "Não foi possível carregar os
  anúncios". Aceitável para testes; com venda de verdade, plano pago ou outra nuvem.
- **O banco começa vazio**: os dados de exemplo só existem no perfil `local`. A vitrine de
  `revende.net` mostra "Ainda não tem ingresso à venda" até alguém anunciar.
- **Trocar o endereço da API exige republicar o front**: `NEXT_PUBLIC_*` é embutido no
  build. Muda a variável na Vercel e dispara a pipeline na `main` (`workflow_dispatch`).
- O Cloud Run antigo saiu do ar porque o projeto do GCP está com o faturamento desligado
  desde 2026-11-27. Voltar para lá é decisão de custo, não de código.

### Geral

- Cobertura de testes em ~45%. O que tem lógica está coberto (`httpClient` 97%,
  `useAsync` 100%, `format` 92%); o que falta são os hooks de página
  (`use<Nome>Hook`), o `AuthContext` e os utilitários de JSON-LD.
- `NEXT_PUBLIC_SITE_URL` precisa apontar para o domínio real em produção: canonical,
  Open Graph, sitemap e JSON-LD saem dele.
- O Nexus do `infra/nexus/` roda em `localhost`, e **runner do GitHub não alcança
  localhost**. Para a publicação sair de verdade: runner self-hosted, Nexus com
  endereço público, ou Nexus no GCP. Ver `infra/nexus/README.md`.
- A pipeline não valida a imagem depois de publicada (smoke test do container).
