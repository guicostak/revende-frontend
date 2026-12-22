import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Modal } from '.';

describe('Modal', () => {
  it('aberto, é um diálogo nomeado pelo título', () => {
    render(
      <Modal open onClose={() => {}} title="Entrar">
        <p>Conteúdo</p>
      </Modal>,
    );

    expect(screen.getByRole('dialog', { name: 'Entrar' })).toBeInTheDocument();
    expect(screen.getByText('Conteúdo')).toBeInTheDocument();
  });

  it('fechado, não renderiza o conteúdo', () => {
    render(
      <Modal open={false} onClose={() => {}} title="Entrar">
        <p>Conteúdo</p>
      </Modal>,
    );

    expect(screen.queryByText('Conteúdo')).not.toBeInTheDocument();
  });

  it('fecha pelo botão "Fechar" e pelo Esc', () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="Entrar">
        <p>Conteúdo</p>
      </Modal>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    // Esc no <dialog> dispara `cancel`.
    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
