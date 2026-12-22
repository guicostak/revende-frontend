---
tags: [negocio, regra, design]
---

# Proteção do pagamento

É o **único argumento de segurança** que a interface usa. Mora em um lugar só:
`PROTECTION_POINTS`, em `src/components/trust/PaymentProtection/index.tsx`.

## O que a tela promete

1. **Você paga, o valor fica retido** — o dinheiro fica retido até o ingresso ser entregue.
2. **Ingresso não chegou? O dinheiro volta** — sem entrega, o comprador recebe o valor de volta.
3. **Quem vende recebe por último** — o valor só é liberado depois da entrega confirmada.

Na home, no rodapé e no login do celular aparece só o selo do `variant="notice"` — "Compre
e revenda com segurança" —, que não promete nada além dos três pontos: a home é enxuta, e a
explicação completa vai para a futura página "Sobre". Os títulos falam com o comprador ("você") e começam pelo medo dele
— é a proteção como resposta, não como recurso.

Vem do plano de negócio (pagamento retido no split do Asaas; vendedor recebe com a
confirmação do comprador ou no fim de um prazo automático).

## Por que só isso

Quem chega à Revende espera ser passado para trás ([[confianca-do-vendedor]]). Qualquer
argumento que não seja verificável — "+10 mil usuários", depoimento, selo de segurança
sem dono — confirma a suspeita em vez de desfazê-la. Mesma lógica de [[urgencia-honesta]].

## Cuidados com a redação

- **"Fica retido", nunca "fica com a Revende".** Quem custodia o valor é o meio de
  pagamento, não a Revende. Custódia de valores é ponto do parecer jurídico pendente, e a
  tela não pode afirmar o contrário.
- **A promessa precisa ser verdade no dia em que alguém puder pagar.** Hoje não existe
  checkout ("Comprar" ainda não tem fluxo), então ninguém paga antes do fluxo existir —
  mas o checkout, quando vier, tem que implementar exatamente os três pontos acima. Se o
  fluxo mudar (prazo, quem confirma, reembolso parcial), o texto muda junto, no mesmo PR.
- Sem números que a API não devolve: prazo de liberação em dias, por exemplo, só entra
  quando for regra configurada no backend.

## Onde aparece

- `/login` e `/cadastro`: painel ao lado do formulário (desktop), abaixo (tablet) e uma
  linha só no celular (`variant="notice"`), via `FormCard`.
- Candidatos naturais: página do evento, perto do botão "Comprar", e o checkout.

## Relacionados

[[regras-de-negocio]] · [[confianca-do-vendedor]] · [[urgencia-honesta]] · [[00-mapa]]
