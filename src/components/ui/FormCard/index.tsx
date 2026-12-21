import { Card } from '@/components/ui/Card';
import { Heading } from '@/components/ui/Heading';

interface FormCardProps {
  /** Vira o `<h1>` da página: tela de formulário tem um título só. */
  title: string;
  description?: string;
  /** Linha abaixo do formulário, como "Não tem conta? Criar conta". */
  footer?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Cartão estreito e centralizado de tela de formulário único — entrar, criar
 * conta. Concentra largura, respiro e hierarquia que cada tela repetia.
 */
export function FormCard({ title, description, footer, children }: FormCardProps) {
  return (
    <div className="mx-auto max-w-md">
      <Card className="p-6 md:p-8">
        <Heading as="h1">{title}</Heading>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
        <div className="mt-6">{children}</div>
        {footer && <p className="mt-4 text-center text-sm text-muted">{footer}</p>}
      </Card>
    </div>
  );
}
