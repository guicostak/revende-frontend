---
tags: [design, ux, regra]
fonte: [ux-heuristics, design-everyday-things, page-cro]
---

# Heurísticas de UX

Princípio central: **não me faça pensar**. Cada interrogação na cabeça do usuário é
carga cognitiva e chance de abandono.

Usuários não leem — escaneiam. Não escolhem o ótimo — escolhem o primeiro que serve.
Não entendem o sistema — se viram.

## As três leis

### 1. Todo elemento deve ser auto-evidente

Nome claro vence nome esperto, sempre.

| Ruim | Bom |
| ---- | --- |
| "Acessar sua conta" | "Entrar" |
| "Publicar oferta de repasse" | "Anunciar ingresso" |
| "Erro de validação" | "A senha precisa ter ao menos 6 caracteres" |

Se o rótulo precisa de explicação, o problema é o rótulo.

### 2. Número de cliques importa menos que a clareza de cada clique

Três cliques óbvios batem um clique confuso. O usuário abandona quando fica em dúvida,
não quando clica demais. Cada passo precisa ser rápido, óbvio e aumentar a confiança de
que está no caminho certo.

### 3. Corte metade das palavras — depois corte metade do que sobrou

- "Bem-vindo ao nosso site!" → apague
- "Por favor, note que é necessário..." → "Digite sua senha para continuar."
- Instrução que ninguém lê → apague

Ver [[copy-de-interface]].

## Heurísticas de Nielsen aplicadas aqui

| Heurística | Como aparece |
| ---------- | ------------ |
| Visibilidade do estado | loading, "Publicando...", `pendingId` — ver [[estados-e-feedback]] |
| Linguagem do usuário | "ingresso", "anúncio", "evento" — nunca "listing", "DTO" |
| Controle e liberdade | "← voltar" na página do evento; Cancelar em toda ação |
| Consistência | mesmo botão, mesmo card, mesmo espaçamento em todas as telas |
| Prevenção de erro | `min`, `required`, `type` corretos — ver [[microinteracoes]] |
| Reconhecer > lembrar | select de eventos existentes em vez de digitar o ID |
| Ajudar a se recuperar | mensagem diz o que fazer, não só o que falhou |

## Onde estou?

Toda página responde três perguntas sem esforço: onde estou, o que posso fazer aqui,
como volto. Navbar fixa + `<PageHeader>` com título + link de volta.

`/evento/[id]` tem breadcrumb (`Início › <evento>`). Ver [[arquitetura-de-informacao]].

## Entrar sem sair da página

Entrar e criar conta abrem um **modal sobre a página** (`AuthModal`), como na Sympla — não
uma tela própria. Quem estava vendo um evento e decidiu entrar continua no evento: a
página por trás não some, e fechar o modal (Esc, clique fora, "Fechar") devolve a pessoa
exatamente onde estava. Trocar entre entrar e criar conta troca o conteúdo do mesmo modal.

Quando a ação pedida exige conta ("Quero vender"), o modal abre com `redirectTo`: criada a
conta, a pessoa segue para onde queria ir, sem refazer o clique.

`/login` e `/cadastro` continuam existindo como reserva — link direto e redirecionamento
de página protegida — com os mesmos formulários (`LoginForm`, `RegisterForm`).

Heurísticas: controle e liberdade do usuário (sair sem perder nada), consistência (um
formulário só), e "onde estou?" respondido pela página que continua visível.

### O formulário dentro do modal (avaliação do Gemini, 2026-12-22)

- **Só o que se usa agora.** Criar conta pede nome, e-mail e senha. O telefone saiu: não
  serve para nada antes de anunciar, e cada campo a mais é gente que desiste no meio. O
  nome continua completo porque é ele que aparece em "Vendido por" — é sinal de confiança.
- **Validação igual nos dois.** Entrar e criar conta validam no envio, com mensagem
  embaixo do campo e borda `danger`; corrigir o campo apaga o erro dele. Nada de balão
  nativo do navegador (`noValidate`).
- **Erro com saída.** "Já existe uma conta com este e-mail." traz "Entrar com este
  e-mail", que troca para entrar com o e-mail preenchido e o foco na senha.
- **Sem aviso de segurança no modal.** "Compre e revenda com segurança" fala de uma
  transação; no modal a pessoa só entra. O aviso continua na home e no rodapé.

## Custo de abandono

O caminho crítico do produto é **buscar → ver evento → comprar** e **anunciar**. Fricção
nesses fluxos custa receita; fricção no resto custa pouco. Priorize nessa ordem.

## Relacionados

[[copy-de-interface]] · [[estados-e-feedback]] · [[acessibilidade]] · [[arquitetura-de-informacao]] · [[00-mapa]]
