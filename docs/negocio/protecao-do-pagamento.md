---
tags: [negocio, regra, design]
---

# Proteção do pagamento

É o **único argumento de segurança** que a interface usa. Mora em um lugar só:
`PROTECTION_POINTS`, em `src/components/trust/PaymentProtection/index.tsx`.

## O que a tela promete

1. O valor pago fica retido até o ingresso ser entregue ao comprador.
2. Se o ingresso não for entregue, o comprador recebe o valor de volta.
3. O valor é liberado para o vendedor depois que a entrega é confirmada.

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
