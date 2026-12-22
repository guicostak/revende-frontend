---
tags: [design, seo, copy, regra]
fonte: [ux-heuristics, copywriting, page-cro]
---

# Copy de interface

Texto é interface. É a parte que o usuário mais lê e a que o buscador mais entende.

## Voz

Português do Brasil, segunda pessoa direta ("você"), tom direto sem ser seco.
Sem "nós da Revende", sem exclamação, sem emoji em texto de sistema.

## Botão diz o resultado, não o mecanismo

| Fraco | Forte |
| ----- | ----- |
| "Enviar" | "Publicar anúncio" |
| "OK" | "Marcar vendido" |
| "Saiba mais" | "Ver oferta" |

Verbo + substantivo. O usuário deve saber o que acontece antes de clicar.

## Título de página

Diz o que a página **é**, não dá boas-vindas. "Meus anúncios", não "Sua área".
O `<h1>` da página é também o sinal mais forte de tema para busca — ver
[[metadata-e-titles]] e [[estrutura-semantica]].

## Vocabulário fixo

Uma coisa, um nome, em toda a aplicação:

| Conceito | Termo | Nunca |
| -------- | ----- | ----- |
| Item à venda | **anúncio** | listing, oferta, post |
| Show/festival | **evento** | atração, festa |
| Papel de ingresso | **inteira / meia-entrada / VIP / backstage** | tipo 1, INTEIRA cru |
| Entrar | **entrar** | logar, acessar, autenticar |

Rótulo de domínio vem de `common/constants/listing.ts`. Não escreva o texto solto no JSX
— senão o mesmo conceito ganha três nomes.

## Erro

Formato: o que aconteceu + o que fazer. Ver [[estados-e-feedback]].

## Home: ganchos (revisão de 2026-12-22, skills `copywriting` e `page-cro`)

| Lugar | Antes | Depois | Por quê |
| ----- | ----- | ------ | ------- |
| `<h1>` | Ingressos de quem não vai mais, com pagamento protegido | Compre ingressos de quem não vai mais | Direto, sem pergunta; "ingressos" no título para busca. Em `display` (30→40px), com "quem não vai mais" em `brand-600`: em `page` (24px) sumia. O `display` só pesava quando o texto era longo e quebrava em duas linhas |
| Apoio do `<h1>` | Ache ingresso para o evento esgotado ou repasse... | "Compre e revenda com segurança", em `brand-600` (`PaymentProtection variant="notice"`) | Selo curto e prático; o mecanismo (valor retido até a entrega) fica no painel completo |
| Carrossel | Eventos com mais ofertas | Ingressos à venda | Curto, sem "oferta" (fora do vocabulário) |
| Grade | Ingressos à venda | Todos os eventos | Não repete o título do carrossel; a grade tem um card por evento |
| Faixa de proteção | Como a Revende protege a compra | saiu da home → página "Sobre" | Home simples: título, uma linha, ingressos |
| Vazio da busca | Nenhum ingresso encontrado | Ninguém está revendendo isso agora + "Ver todos os eventos" | Vazio com saída, sem parágrafo |
| Vazio geral | Nenhum ingresso à venda no momento | Ainda não tem ingresso à venda + "Anunciar meu ingresso" | Converte quem chegou para vender |
| Botões | Ver as N ofertas / Mais N ofertas | Ver os N anúncios / Mais N anúncios | Vocabulário fixo |

**Princípio:** a home é para achar ingresso, não para ler. Título, uma linha de proteção e
a vitrine; o que precisa de parágrafo vai para a página "Sobre".

Fora, de propósito: número de usuários, depoimento, "100% seguro" e contagem regressiva —
proibidos por [[protecao-do-pagamento]] e [[urgencia-honesta]].

## Corte

Escreva, depois corte metade. "Comece a comprar e revender ingressos em minutos." é uma
frase de apoio — não vira parágrafo.

## Copy e busca

Texto de interface é o conteúdo indexável destas páginas. Escreva a palavra que o
usuário busca — "ingresso", "revenda", "evento", o nome da cidade — de forma natural no
`<h1>` e no primeiro parágrafo. Não repita a palavra até doer: leia em voz alta; se soar
forçado, o Google também acha.

## Relacionados

[[heuristicas-ux]] · [[metadata-e-titles]] · [[estados-e-feedback]] · [[ai-seo]] · [[00-mapa]]
