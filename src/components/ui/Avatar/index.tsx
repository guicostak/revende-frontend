'use client';

import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/common/utils';
import { avatarInitial, avatarTone } from './helpers/avatar';

type AvatarSize = 'sm' | 'md';

const SIZE: Record<AvatarSize, { px: number; box: string; text: string }> = {
  sm: { px: 24, box: 'h-6 w-6', text: 'text-xs' },
  md: { px: 32, box: 'h-8 w-8', text: 'text-sm' },
};

// Classes por extenso: o Tailwind só gera a classe que encontra escrita no código.
const TONE_CLASSES = [
  'bg-avatar-1',
  'bg-avatar-2',
  'bg-avatar-3',
  'bg-avatar-4',
  'bg-avatar-5',
  'bg-avatar-6',
] as const;

interface AvatarProps {
  /** Nome da pessoa: dá a inicial e a cor quando não há foto. */
  name: string;
  /** Foto da pessoa. Ausente — ou quebrada — vira a inicial. */
  src?: string | null;
  /** `sm` (24px) ao lado de texto corrido; `md` (32px) no menu da conta. */
  size?: AvatarSize;
  className?: string;
}

/**
 * Foto da pessoa num círculo; sem foto, a inicial sobre uma cor que sai do nome — como
 * no Google. Decorativo: o nome sempre aparece escrito ao lado, então o avatar não tem
 * texto alternativo e o leitor de tela não lê o nome duas vezes.
 */
export function Avatar({ name, src, size = 'sm', className }: AvatarProps) {
  // Foto que não carrega (link velho, host fora do ar) cai na inicial, sem ícone quebrado.
  const [failed, setFailed] = useState(false);
  const { px, box, text } = SIZE[size];

  if (src && !failed) {
    return (
      <Image
        src={src}
        alt=""
        width={px}
        height={px}
        onError={() => setFailed(true)}
        className={cn('shrink-0 rounded-full object-cover', box, className)}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center rounded-full font-bold text-on-brand',
        box,
        text,
        TONE_CLASSES[avatarTone(name)],
        className,
      )}
    >
      {avatarInitial(name)}
    </span>
  );
}
