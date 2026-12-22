import { Children } from 'react';

interface ScrollRowProps {
  /** Título da fileira. */
  heading: React.ReactNode;
  /** `id` do título, para a lista ser anunciada com o nome dele. */
  labelledBy: string;
  /** Um filho por item. */
  children: React.ReactNode;
}

/**
 * Fileira de itens que rola para o lado, com encaixe.
 *
 * Sem setas, por decisão (2026-12-22): o item cortado na borda é o sinal de que tem mais.
 * Rola com o dedo, o trackpad, Shift + roda do mouse ou Tab entre os itens.
 *
 * Diferente do `Carousel`: aqui se vê vários itens de uma vez e nada troca sozinho.
 */
export function ScrollRow({ heading, labelledBy, children }: ScrollRowProps) {
  return (
    <div>
      <div className="mb-4">{heading}</div>

      {/* Encosta nas bordas da tela no celular (-mx-4): a fileira continua além da margem.
          O py-2 é folga para a sombra e o anel de foco, que o overflow cortaria. */}
      <ul
        aria-labelledby={labelledBy}
        className="scrollbar-none -mx-4 -my-2 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 py-2 md:mx-0 md:scroll-px-0 md:px-0 lg:gap-6"
      >
        {Children.map(children, (child) => (
          <li className="w-40 shrink-0 snap-start md:w-56 lg:w-64">{child}</li>
        ))}
      </ul>
    </div>
  );
}
