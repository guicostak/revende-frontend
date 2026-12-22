const LOCALE = 'pt-BR';

/**
 * Fuso de exibição: horário de Brasília. A API devolve instantes (UTC), e o servidor do
 * front roda em UTC — sem fuso explícito, um show às 21h sairia "00:00 do dia seguinte".
 */
export const DISPLAY_TIME_ZONE = 'America/Sao_Paulo';

/** Formata um número como moeda brasileira: 120 -> "R$ 120,00". */
export function formatBRL(value: number): string {
  return value.toLocaleString(LOCALE, { style: 'currency', currency: 'BRL' });
}

/** Formata uma data ISO como "12 de mar. de 2026, 20:00". */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(LOCALE, {
    timeZone: DISPLAY_TIME_ZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Quando é o evento, no formato curto que o comprador lê nos sites de ingresso:
 * "Sáb, 1 mai 2027 · 21h" (ou "21h30"). Dia da semana porque é por ele que se decide
 * se dá para ir; sem os pontos de abreviação do `Intl`, que poluem a linha.
 */
export function dataDoEvento(iso: string): string {
  const parte = Object.fromEntries(
    new Intl.DateTimeFormat(LOCALE, {
      timeZone: DISPLAY_TIME_ZONE,
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(new Date(iso))
      .map(({ type, value }) => [type, value.replace('.', '')]),
  );
  const diaDaSemana = parte.weekday.charAt(0).toUpperCase() + parte.weekday.slice(1);
  const hora = parte.minute === '00' ? `${parte.hour}h` : `${parte.hour}h${parte.minute}`;
  return `${diaDaSemana}, ${parte.day} ${parte.month} ${parte.year} · ${hora}`;
}

/** Formata uma data ISO sem o horário. */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(LOCALE, {
    timeZone: DISPLAY_TIME_ZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/** Dia e mês curtos, separados, para o pôster do evento: `{ day: '24', month: 'jan' }`. */
export function posterDate(iso: string): { day: string; month: string } {
  const date = new Date(iso);
  return {
    day: date.toLocaleDateString(LOCALE, { timeZone: DISPLAY_TIME_ZONE, day: '2-digit' }),
    month: date
      .toLocaleDateString(LOCALE, { timeZone: DISPLAY_TIME_ZONE, month: 'short' })
      .replace('.', ''),
  };
}

/** Converte um `datetime-local` do formulário para ISO 8601. */
export function toIsoDate(localDateTime: string): string {
  return new Date(localDateTime).toISOString();
}

/** Primeiro nome, para saudações e badges. */
export function firstName(fullName: string): string {
  return fullName.trim().split(' ')[0] ?? fullName;
}

/** Percentual de desconto entre o preço original e o de revenda. */
export function discountPercent(originalPrice: number, price: number): number {
  if (originalPrice <= 0 || price >= originalPrice) return 0;
  return Math.round((1 - price / originalPrice) * 100);
}

/** Dia do calendário em Brasília, como número de dias desde 1970 — para subtrair datas. */
function calendarDay(date: Date): number {
  const MS_PER_DAY = 86_400_000;
  // `en-CA` formata como AAAA-MM-DD, que o `Date` lê sem ambiguidade.
  const ymd = date.toLocaleDateString('en-CA', { timeZone: DISPLAY_TIME_ZONE });
  return Date.parse(`${ymd}T00:00:00Z`) / MS_PER_DAY;
}

/** Dias de calendário (em Brasília) entre hoje e a data do evento. Negativo se já passou. */
export function daysUntil(iso: string): number {
  return calendarDay(new Date(iso)) - calendarDay(new Date());
}

/**
 * Rótulo de proximidade do evento, só quando ele de fato está perto.
 *
 * Devolve `null` fora da janela de 7 dias — urgência aqui é informação, não
 * pressão: ver `docs/negocio/urgencia-honesta.md`.
 */
export function eventProximityLabel(iso: string): string | null {
  const days = daysUntil(iso);
  if (days < 0) return null;
  if (days === 0) return 'Hoje';
  if (days === 1) return 'Amanhã';
  if (days <= 7) return `Faltam ${days} dias`;
  return null;
}

/** "Último ingresso" / "2 ingressos" — escassez a partir do estoque real. */
export function quantityLabel(quantity: number): string {
  if (quantity === 1) return 'Último ingresso';
  return `${quantity} ingressos`;
}
