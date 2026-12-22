/**
 * Mostra CNPJ, endereço e redes sociais? Sempre, se forem os reais; se forem de exemplo,
 * só fora de produção — para ver o rodapé completo no desenvolvimento sem publicar dado
 * inventado.
 */
export function mostrarDadosInstitucionais(saoExemplo: boolean, ambiente: string | undefined): boolean {
  return !saoExemplo || ambiente !== 'production';
}
