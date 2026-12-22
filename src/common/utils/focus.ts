/**
 * Põe o foco no campo `name` do formulário. Depois de um envio com erro, o foco ia para
 * o fim da página — o botão fica desabilitado durante o envio e o navegador o tira de
 * lá —, e quem usa teclado ou leitor de tela perdia o lugar.
 *
 * Espera o próximo quadro: o campo pode estar acabando de ser reabilitado pelo React.
 */
export function focusFormField(form: HTMLFormElement | null, name: string): void {
  requestAnimationFrame(() => {
    const field = form?.elements.namedItem(name);
    if (field instanceof HTMLElement) field.focus();
  });
}
