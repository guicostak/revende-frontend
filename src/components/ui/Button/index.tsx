'use client';

import Link from 'next/link';
import { cn } from '@/common/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'neutral' | 'ghost' | 'danger' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'adaptive';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  // Hover invertido: herdado do botão do projeto antigo.
  primary:
    'bg-brand-500 text-on-brand border border-brand-500 hover:bg-surface hover:text-brand-500',
  // Texto em brand-700: brand-500 sobre branco dá 4.28:1 e reprova para texto pequeno.
  secondary:
    'bg-surface text-brand-700 border border-brand-700 hover:bg-brand-700 hover:text-on-brand',
  // Ação de terceiro (entrar com Google): sem a cor da marca, para não competir com o primário.
  neutral: 'bg-surface text-ink border border-line hover:bg-surface-muted',
  ghost: 'bg-transparent text-muted border border-transparent hover:bg-surface-muted',
  danger: 'bg-danger text-on-brand border border-danger hover:bg-surface hover:text-danger',
  success: 'bg-success text-on-brand border border-success hover:bg-surface hover:text-success',
};

/**
 * Altura mínima de alvo de toque: 44px (`h-11`).
 *
 * `sm` fica abaixo disso de propósito e só pode ser usado em contexto denso de
 * desktop, ao lado de outro conteúdo clicável — nunca como a ação principal de
 * uma tela no celular. Ver `docs/design/acessibilidade.md`.
 *
 * `adaptive` é o tamanho do header: 44px no toque, 36px a partir de `lg`, alinhado com o
 * campo de busca. No celular é mais estreito (`px-4`), para logo, "Entrar" e "Quero
 * vender" caberem numa linha de 375px.
 */
const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-6 text-sm',
  lg: 'h-12 px-8 text-base',
  adaptive: 'h-11 px-4 text-sm lg:h-9 lg:px-5',
};

/** Botão só de ícone: quadrado com o mesmo alvo de toque do tamanho correspondente. */
const ICON_ONLY_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 w-9',
  md: 'h-11 w-11',
  lg: 'h-12 w-12',
  adaptive: 'h-11 w-11 lg:h-9 lg:w-9',
};

// `whitespace-nowrap`: rótulo de botão nunca quebra em duas linhas — o alvo
// deforma e a altura fixa do tamanho passa a mentir.
const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition-colors duration-base disabled:cursor-not-allowed disabled:opacity-60';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  /** Bordas totalmente arredondadas em vez do raio padrão de 10px. */
  pill?: boolean;
  /** Só ícone, sem rótulo visível. Exige `aria-label`. */
  iconOnly?: boolean;
}

type ButtonProps = BaseProps & React.ButtonHTMLAttributes<HTMLButtonElement>;

type ButtonLinkProps = BaseProps &
  Omit<React.ComponentProps<typeof Link>, 'className'> & {
    href: React.ComponentProps<typeof Link>['href'];
    className?: string;
  };

function buttonClasses(
  { variant = 'primary', size = 'md', fullWidth, pill, iconOnly }: BaseProps,
  extra?: string,
) {
  return cn(
    BASE_CLASSES,
    VARIANT_CLASSES[variant],
    iconOnly ? ICON_ONLY_CLASSES[size] : SIZE_CLASSES[size],
    pill ? 'rounded-full' : 'rounded-brand',
    fullWidth && 'w-full',
    extra,
  );
}

export function Button({
  variant,
  size,
  fullWidth,
  pill,
  iconOnly,
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, fullWidth, pill, iconOnly }, className)}
      {...props}
    />
  );
}

/** Mesmo visual do Button, mas navega — evita `onClick={() => router.push()}`. */
export function ButtonLink({
  variant,
  size,
  fullWidth,
  pill,
  iconOnly,
  className,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={buttonClasses({ variant, size, fullWidth, pill, iconOnly }, className)}
      {...props}
    />
  );
}
