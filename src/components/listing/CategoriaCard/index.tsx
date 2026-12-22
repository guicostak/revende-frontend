import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@/components/ui';
import type { Categoria } from '@/types';
import { descricaoDaCategoria, fotoDaCategoria } from './helpers/apresentacao';

interface CategoriaCardProps {
  categoria: Categoria;
  /** Vitrine filtrada pela categoria (e pela cidade que já estava valendo). */
  href: string;
}

/**
 * Cartão vertical de "Explore por categoria", como as coleções da Sympla: foto, nome e uma
 * frase sobre degradê escuro. O cartão inteiro é o link, e a foto é decorativa (`alt=""`).
 *
 * Com mouse (desktop), a frase aparece ao passar por cima ou ao chegar pelo Tab, a foto
 * aproxima e a seta anda — é o que dá vida à fileira. No toque não existe "passar por
 * cima", então ali a frase fica sempre à vista.
 */
export function CategoriaCard({ categoria, href }: CategoriaCardProps) {
  const foto = fotoDaCategoria(categoria.slug);
  const descricao = descricaoDaCategoria(categoria.slug);

  return (
    <Link
      href={href}
      className="group relative block aspect-4/5 overflow-hidden rounded-brand bg-brand-700 text-on-brand shadow-soft transition-shadow duration-base hover:shadow-card"
    >
      {foto && (
        <Image
          src={foto}
          alt=""
          fill
          sizes="(max-width: 768px) 10rem, 16rem"
          className="object-cover transition-transform duration-slow group-hover:scale-110 group-focus-visible:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      )}
      {/* Película que garante 4.5:1 para o texto branco; escurece mais quando a frase aparece. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/40 to-transparent transition-colors duration-slow group-hover:via-ink/60"
      />
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4">
        <span className="min-w-0">
          <span className="block font-heading text-title-card md:text-title-section">{categoria.nome}</span>
          {descricao && (
            <span className="mt-1 line-clamp-2 text-xs text-on-brand/90 transition-all duration-slow md:max-h-0 md:text-sm md:opacity-0 md:group-hover:max-h-16 md:group-hover:opacity-100 md:group-focus-visible:max-h-16 md:group-focus-visible:opacity-100 motion-reduce:transition-none">
              {descricao}
            </span>
          )}
        </span>
        <span
          aria-hidden="true"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-on-brand/20 transition-transform duration-base group-hover:translate-x-1 motion-reduce:transition-none"
        >
          <Icon name="chevron-right" size="sm" />
        </span>
      </span>
    </Link>
  );
}
