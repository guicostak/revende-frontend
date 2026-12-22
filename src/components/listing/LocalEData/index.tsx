import { cn, dataDoEvento } from '@/common/utils';
import { Icon } from '@/components/ui';

export type LocalEDataTone = 'muted' | 'inverse';

const TONE_CLASSES: Record<LocalEDataTone, string> = {
  muted: 'text-muted',
  inverse: 'text-on-brand/90',
};

interface LocalEDataProps {
  /** Data do evento, ISO. */
  date: string;
  city: string;
  /** Onde, quando cabe: a página do evento mostra; o card deixa para o cartaz. */
  venue?: string;
  tone?: LocalEDataTone;
  className?: string;
}

/**
 * Onde e quando, cada um com o seu ícone — pino e calendário, como na Sympla. É a linha
 * que decide o ingresso junto com o nome (regra 11 do CLAUDE.md), então é a mesma em
 * todo lugar que mostra um evento.
 *
 * A UF não aparece: o evento guarda só o nome da cidade, e há nomes repetidos entre
 * estados — inferir a UF seria inventar dado.
 */
export function LocalEData({ date, city, venue, tone = 'muted', className }: LocalEDataProps) {
  return (
    <p className={cn('flex flex-wrap items-center gap-x-4 gap-y-1 text-sm', TONE_CLASSES[tone], className)}>
      <span className="flex min-w-0 items-center gap-1.5">
        <Icon name="map-pin" size="sm" />
        <span className="truncate">{venue ? `${venue} · ${city}` : city}</span>
      </span>
      <span className="flex items-center gap-1.5">
        <Icon name="calendar" size="sm" />
        <time dateTime={date}>{dataDoEvento(date)}</time>
      </span>
    </p>
  );
}
