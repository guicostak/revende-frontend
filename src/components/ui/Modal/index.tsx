'use client';

import { useEffect, useRef } from 'react';
import { Heading } from '@/components/ui/Heading';
import { Icon } from '@/components/ui/Icon';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** Título visível; também nomeia o diálogo para o leitor de tela. */
  title: string;
  children: React.ReactNode;
}

/**
 * Diálogo modal sobre o `<dialog>` nativo: `showModal()` já prende o foco dentro dele,
 * deixa o resto da página inerte e fecha no Esc — sem biblioteca e sem reimplementar
 * nada disso à mão. Fecha também no clique fora (no fundo) e no botão "Fechar".
 *
 * Enquanto aberto, trava a rolagem da página: rolar o fundo por trás do diálogo
 * desorienta, principalmente no celular.
 */
export function Modal({ open, onClose, title, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = `modal-${title.toLowerCase().replace(/\s+/g, '-')}`;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      // jsdom não implementa `showModal`; no navegador ele sempre existe.
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      // O `<dialog>` foca o primeiro elemento focável, que seria o "Fechar". Num modal de
      // formulário, quem abre quer digitar: o foco vai para o primeiro campo.
      dialog.querySelector<HTMLElement>('input, select, textarea')?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const { style } = document.documentElement;
    const previous = style.overflow;
    style.overflow = 'hidden';
    return () => {
      style.overflow = previous;
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      // Esc dispara `cancel`: o estado do pai é quem fecha, para não dessincronizar.
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // Clique no próprio <dialog> (e não no conteúdo) é clique no fundo.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      // A altura máxima e a rolagem interna vêm do estilo nativo do <dialog> (100% menos margem).
      className="m-auto w-full max-w-md overflow-y-auto rounded-brand bg-surface p-0 text-ink shadow-overlay backdrop:bg-overlay backdrop:backdrop-blur-overlay open:animate-fade-in"
    >
      {open && (
        <div className="p-6 md:p-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <Heading as="h2" size="page" id={titleId}>
              {title}
            </Heading>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="-mr-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-full text-muted transition-colors duration-fast hover:bg-surface-muted hover:text-ink"
            >
              <Icon name="close" />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
