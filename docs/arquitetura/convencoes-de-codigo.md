---
tags: [arquitetura, regra]
fonte: [clean-code, pragmatic-programmer]
---

# Convenções de código

## Idioma — domínio em português, mecanismo em inglês

Decisão de 2026-12-22, a mesma nos dois repositórios (ADR-0006 do `revende-backend`).

| Em português, sem acento | Em inglês |
| ------------------------ | --------- |
| Tipo, componente, service, hook e função **de domínio**: `Cidade`, `CidadeField`, `localidadeService`, `buscarCidades` | Primitivo de UI sem domínio: `Button`, `Autocompletefield`, `Carousel` |
| Campo e rota da API que espelham o backend: `/api/cidades`, `nome` | Infraestrutura: `httpClient`, `fetchJson`, `normalizeForSearch` |
| Constante de regra: `TAMANHO_MINIMO_DA_BUSCA` | Convenção do React: `use…Hook`, `handle…`, `on…`, `set…` |
| Texto de interface, comentários, mensagens de erro, rotas de página | Props que imitam o HTML: `value`, `onChange`, `name`, `required` |

O nome junta os dois: termo do domínio + papel técnico — `CidadeField`,
`useCidadeFieldHook`, `setCidadeDoEvento`.

Motivo: a conversa, a tela e as regras dizem *anúncio*, *evento*, *cidade*; o código dizia
`TicketListing`, que ninguém do negócio usa e que se lê como "lista". A linguagem ubíqua do
DDD pede a mesma palavra nos dois lugares. O mecanismo fica em inglês porque conversa com
React, Next e o próprio HTML.

**Sem renomeação em massa**: código novo já nasce em português; o que existe em inglês
(`Listing…`, `Event…`) fica, e só muda junto com o backend quando aquele agregado for
remodelado — e aí inteiro, nunca só um lado.

## Nomes

| Coisa            | Padrão                  | Exemplo             |
| ---------------- | ----------------------- | ------------------- |
| Componente       | `PascalCase`            | `CidadeField`       |
| Hook de tela     | `use<Nome>Hook`         | `useAnunciarHook`   |
| Hook genérico    | `use<Coisa>`            | `useAsync`          |
| Service          | `<domínio>Service`      | `localidadeService` |
| Constante        | `SCREAMING_SNAKE_CASE`  | `TICKET_TYPE_LABELS`|
| Arquivo de componente | sempre `index.tsx` na pasta do componente | |

Booleano começa com `is`/`has`/`should`. Handler começa com `handle`. Prop de callback
começa com `on`.

## Imports

Sempre pelo alias `@/`. Nada de `../../`.

Ordem: libs externas → `@/` → relativos. Tipo entra com `import type`.

## Tipos

- Sem `any`. Use `unknown` e faça narrowing.
- DTO da API vive em `src/types/`, com o sufixo `Dto`.
- União fechada vem de `as const` + `typeof`, não de enum:
  ```ts
  export const TICKET_TYPES = ['INTEIRA', 'MEIA', 'VIP', 'BACKSTAGE'] as const;
  export type TicketType = (typeof TICKET_TYPES)[number];
  ```
  Assim a lista existe em runtime (para popular um `<select>`) e o tipo sai de graça.
- Objeto que vai virar query string precisa ser `type`, não `interface` — interface não é
  atribuível a `Record<string, ...>`. Ver `EventFilters` em `src/types/event.ts`.

## Comentários

Explicam **por quê**, não **o quê**. Se o comentário descreve o que a linha faz, o nome
da função é que está ruim.

JSDoc de uma linha em tudo que é exportado de `services/`, `hooks/` e `common/utils/`.

## Antes de fechar

```bash
npx tsc --noEmit && npm run build
```

## Relacionados

[[camadas]] · [[componentes]] · [[hooks]] · [[00-mapa]]
