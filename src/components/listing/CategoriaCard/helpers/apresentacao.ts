/**
 * Foto e frase de cada categoria. A API não guarda nenhuma das duas: é apresentação, e a
 * lista muda pouco (`GET /api/categorias`). Categoria nova sem entrada aqui sai com o
 * fundo da marca e sem frase — nunca uma foto qualquer.
 *
 * A frase é curta de propósito: no celular ela fica sempre à vista, num cartão de 160px.
 *
 * Fotos do Unsplash, escolhidas a dedo; nenhuma repete a de um evento de exemplo, para o
 * cartão não parecer o anúncio logo abaixo.
 */
const APRESENTACAO: Record<string, { foto: string; descricao: string }> = {
  shows: {
    foto: 'photo-1429962714451-bb934ecdc4ec', // mãos em coração diante do palco
    descricao: 'Turnês nacionais e internacionais.',
  },
  festivais: {
    foto: 'photo-1533174072545-7a4b6ad7a6c3', // chuva de confete sobre o público
    descricao: 'Vários palcos, muita música.',
  },
  esportes: {
    foto: 'photo-1522778119026-d647f0596c20', // estádio
    descricao: 'Futebol, corridas e lutas.',
  },
  festas: {
    foto: 'photo-1496024840928-4c417adf211d', // pó colorido
    descricao: 'Baladas, raves e open bar.',
  },
  teatro: {
    foto: 'photo-1585699324551-f6c309eedeca', // palco com plateia
    descricao: 'Peças, musicais e dança.',
  },
  'stand-up': {
    foto: 'photo-1516280440614-37939bbacd81', // microfone
    descricao: 'Comédia ao vivo.',
  },
  infantil: {
    foto: 'photo-1503454537195-1dcabb73ffb9', // criança brincando com tinta
    descricao: 'Para ir com as crianças.',
  },
};

export function fotoDaCategoria(slug: string): string | null {
  const item = APRESENTACAO[slug];
  return item ? `https://images.unsplash.com/${item.foto}?w=640&q=70&auto=format&fit=crop` : null;
}

export function descricaoDaCategoria(slug: string): string | null {
  return APRESENTACAO[slug]?.descricao ?? null;
}
