import { cn } from '@/common/utils';
import { Heading } from '@/components/ui/Heading';

interface FormCardProps {
  /** Vira o `<h1>` da página: tela de formulário tem um título só. */
  title: string;
  description?: string;
  /** Linha abaixo do formulário, como "Não tem conta? Criar conta". */
  footer?: React.ReactNode;
  /**
   * Conteúdo de apoio, numa faixa cinza sem cartão: coluna à direita no desktop,
   * faixa abaixo do formulário no tablet, escondido no celular.
   */
  aside?: React.ReactNode;
  /** Versão de uma linha do apoio, só no celular, logo abaixo do subtítulo. */
  notice?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Tela de formulário único — entrar, criar conta.
 *
 * O formulário fica sobre o branco, sem cartão em volta; o apoio vive numa faixa
 * de outro tom. Dois cartões iguais lado a lado faziam o olho disputar entre agir
 * e ler — aqui o formulário é o único bloco com cara de ação.
 * Ver `docs/design/direcao-visual.md`.
 *
 * O nome ficou do desenho anterior (cartão); trocar quebraria imports sem ganho.
 */
export function FormCard({ title, description, footer, aside, notice, children }: FormCardProps) {
  return (
    <div className={cn(Boolean(aside) && 'lg:grid lg:grid-cols-12')}>
      <div className={cn('px-4 py-12 md:py-16', Boolean(aside) && 'lg:col-span-7')}>
        <div className="mx-auto w-full max-w-md">
          <Heading as="h1">{title}</Heading>
          {description && <p className="mt-2 text-sm text-muted">{description}</p>}
          {notice && <div className="mt-4 md:hidden">{notice}</div>}
          <div className="mt-8">{children}</div>
          {footer && <p className="mt-6 text-center text-sm text-muted">{footer}</p>}
        </div>
      </div>

      {aside && (
        <aside className="hidden border-line px-4 py-12 md:block md:border-t md:py-16 lg:col-span-5 lg:flex lg:items-center lg:border-l lg:border-t-0">
          <div className="mx-auto w-full max-w-md">{aside}</div>
        </aside>
      )}
    </div>
  );
}
