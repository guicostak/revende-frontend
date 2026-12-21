import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Popover, PopoverItem } from './index';

function renderPopover(onOpen = vi.fn()) {
  render(
    <div>
      <p>fora</p>
      <Popover trigger="Cidade" onOpen={onOpen}>
        {(close) => (
          <PopoverItem selected onSelect={close}>
            Recife
          </PopoverItem>
        )}
      </Popover>
    </div>,
  );
  return { onOpen, trigger: screen.getByRole('button', { name: 'Cidade' }) };
}

describe('Popover', () => {
  it('abre pelo botão, avisa por aria-expanded e chama onOpen', async () => {
    const { onOpen, trigger } = renderPopover();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Recife' })).toBeInTheDocument();
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('fecha com Esc e devolve o foco ao botão', async () => {
    const { trigger } = renderPopover();
    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('button', { name: 'Recife' })).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('fecha com clique fora', async () => {
    const { trigger } = renderPopover();
    await userEvent.click(trigger);
    await userEvent.click(screen.getByText('fora'));

    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('fecha depois de uma escolha e marca o item atual', async () => {
    const { trigger } = renderPopover();
    await userEvent.click(trigger);
    const item = screen.getByRole('button', { name: 'Recife' });
    expect(item).toHaveAttribute('aria-current', 'true');

    await userEvent.click(item);

    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});
