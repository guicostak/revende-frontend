/**
 * Dados da empresa e perfis oficiais, exibidos no rodapé.
 *
 * Por enquanto são **de exemplo**: a empresa ainda não existe. Enquanto
 * `DADOS_INSTITUCIONAIS_SAO_EXEMPLO` for `true`, o rodapé só os mostra fora de produção —
 * CNPJ inventado no site publicado é informação falsa ao consumidor (e pode coincidir com
 * o de uma empresa real), e perfil de rede social que não é nosso leva a pessoa a outro
 * dono. Com os dados reais: preencha os valores e troque a constante para `false`.
 */
export const DADOS_INSTITUCIONAIS_SAO_EXEMPLO = true;

export const EMPRESA = {
  razaoSocial: 'REVENDE INTERMEDIAÇÃO DE INGRESSOS LTDA',
  cnpj: '00.000.000/0000-00',
  endereco: 'Rua Exemplo, nº 100, Centro, São Paulo/SP, CEP 00000-000',
} as const;

export type RedeSocial = 'instagram' | 'facebook' | 'linkedin' | 'tiktok';

/** De exemplo, apontam para a página inicial de cada rede, não para um perfil. */
export const REDES_SOCIAIS: readonly { rede: RedeSocial; nome: string; href: string }[] = [
  { rede: 'instagram', nome: 'Instagram', href: 'https://www.instagram.com/' },
  { rede: 'facebook', nome: 'Facebook', href: 'https://www.facebook.com/' },
  { rede: 'linkedin', nome: 'LinkedIn', href: 'https://www.linkedin.com/' },
  { rede: 'tiktok', nome: 'TikTok', href: 'https://www.tiktok.com/' },
];
