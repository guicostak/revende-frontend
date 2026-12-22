---
tags: [arquitetura, regra]
fonte: [clean-architecture, release-it]
---

# Services e HTTP

`src/services/httpClient.ts` é a **única** saída HTTP da aplicação.

## O que o httpClient resolve (e ninguém mais precisa resolver)

- Monta a URL a partir de `BASE_API_URL` + `API_ENDPOINTS`
- Injeta `Authorization: Bearer <token>` quando há sessão
- Serializa/desserializa JSON e trata `204 No Content`
- Descarta query params vazios
- Normaliza qualquer falha em `ApiError`, que carrega o `status` HTTP

## Regras

- Um service por domínio: `authService`, `eventService`, `listingService`.
- Service recebe e devolve tipos de `src/types/`. Nada de `any`, nada de `Response`.
- Endpoint novo entra em `config/apiConfig.ts` → `API_ENDPOINTS`. Nunca concatene path
  na mão dentro do service.
- Service não conhece React. Sem hooks, sem estado, sem `router`.
- Erro sobe como exceção. Quem captura é o hook, com `toErrorMessage(err, 'fallback')`.

## Falha é estado normal, não exceção

A API cai. A rede oscila. Toda chamada tem três resultados possíveis — sucesso, erro e
"ainda carregando" — e os três precisam ter UI. É por isso que existe [[hooks|useAsync]]:
para que nenhum hook reinvente esse trio e nenhuma tela esqueça um dos três.

`ApiError.status` existe para decisões futuras (401 → deslogar, 429 → backoff). Hoje só
a mensagem é usada; o status já está preservado para quando precisar.

## Anti-padrões

```ts
// ❌ fetch na página
const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/listings`);

// ❌ path na mão dentro do service
httpClient.get(`/api/listings/${id}/sold`);

// ✅
listingService.markSold(id);
```


## Listas paginadas

Toda lista pública da API vem como `PageDto<T>` (`content`, `page`, `size`,
`totalElements`, `totalPages`), com ordenação fixa do backend. O service devolve a página
inteira; quem precisa só dos itens lê `.content`. O total para exibir ("12 anúncios") é
`totalElements`, nunca `content.length`.

Filtro é responsabilidade da API (`listingService.list({ q, city, eventId })`). Filtrar no
front uma lista paginada mostra só o que coube na primeira página.

## Datas

A API devolve instantes em UTC. Toda formatação passa por `common/utils/format.ts`, que
fixa `America/Sao_Paulo`: o servidor do front roda em UTC, e sem fuso explícito um show
às 21h viraria "00:00 do dia seguinte" — e o "Hoje" viraria "Amanhã".

## Sessão e renovação

O access token vale 1 hora; o refresh token, 7 dias, e é **rotacionado a cada uso**. A
sessão (os dois tokens e o usuário) mora em `services/session.ts`, e o `httpClient`
renova sozinho:

1. Requisição autenticada recebe 401 → chama `/api/auth/refresh` **uma vez**.
2. Deu certo → salva a sessão nova e repete a requisição original uma vez.
3. Refresh recusado (401) → encerra a sessão; o `AuthContext` escuta e o header atualiza.
   API fora do ar no refresh não encerra nada.

Duas garantias, porque o backend revoga **todas** as sessões da conta se o mesmo refresh
token for usado duas vezes:

- requisições simultâneas com 401 dividem a mesma renovação (promessa única);
- abas diferentes se revezam pela Web Locks API, e quem chega depois só confere se o
  token já mudou.

Rota com `auth: false` (login, cadastro) nunca tenta renovar.

## Relacionados

[[camadas]] · [[hooks]] · [[estado-e-autenticacao]] · [[00-mapa]]
