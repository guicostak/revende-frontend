---
tags: [design, regra]
fonte: [web-typography, refactoring-ui]
---

# Tipografia

Uma família só: `Arial, Helvetica, sans-serif` (o `mainFont` herdado). Hierarquia vem de
tamanho e peso, não de fonte nova.

Títulos usam `--font-heading`, que hoje é a mesma família. Ele existe para que trocar a
fonte dos títulos seja uma linha no `globals.css`, e não uma caça por componente.

## Escala

Os títulos são **papéis**: o token carrega tamanho, entrelinha e peso juntos
(`--text-title-page--line-height`, `--text-title-page--font-weight`). Componente nenhum
escreve `text-2xl font-bold`; ele escreve `text-title-page`, e mudar a escala é mudar o
`@theme`.

| Papel | Classe | Tamanho | Peso | Entrelinha |
| ----- | ------ | ------- | ---- | ---------- |
| Hero | `text-display` | 30→40px | 800 (no token) | 1.1 (no token) |
| Título de página | `text-title-page` | 24px | 700 (no token) | 32px (no token) |
| Título de seção | `text-title-section` | 20px | 700 (no token) | 28px (no token) |
| Título de card | `text-title-card` | 16px | 700 (no token) | 24px (no token) |
| Rótulo acima do título | `text-eyebrow` + `uppercase` | 12px | 600 (no token) | 16px, espaçamento .025em |
| Corpo | `text-base` | `font-normal` | `leading-relaxed` |
| Secundário | `text-sm` | `font-normal` | padrão |
| Metadado / label | `text-xs` | `font-semibold` | padrão |

`text-display` é fluido (`clamp`): cresce de 30px a 40px entre 375px e 1024px de tela.
Por isso **não** recebe `md:`/`lg:` — o degrau é contínuo.

Na prática você não digita nenhuma dessas classes: use `<Heading>`, que amarra tag
semântica e tamanho visual, e `<Eyebrow>` para o rótulo. Ver `DESIGN_SYSTEM.md` §3.

## Regras

- Corpo nunca abaixo de 16px (`text-base`). `text-sm` é para apoio, não para leitura.
- Título tem entrelinha apertada (1.1–1.25); texto corrido, folgada (1.5–1.75).
- Linha de texto entre 45 e 75 caracteres. Bloco corrido leva `max-w-prose`.
- Peso mínimo 400. Nada de `font-light` em corpo.
- `font-bold` é ênfase, não decoração. Se metade do parágrafo está em bold, nada está.

## Hierarquia de heading é semântica, não visual

`<h1>` … `<h6>` definem a estrutura do documento — não escolha a tag pelo tamanho que
ela renderiza. Um `<h2>` que precisa parecer pequeno recebe `size="card"`; ele continua
sendo `<h2>`.

Isso não é detalhe de estilo: é o que leitor de tela e buscador usam para entender a
página. Ver [[estrutura-semantica]] e [[acessibilidade]].

## Relacionados

[[hierarquia-visual]] · [[estrutura-semantica]] · [[acessibilidade]] · [[00-mapa]]
