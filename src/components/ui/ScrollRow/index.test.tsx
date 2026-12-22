import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ScrollRow } from '.';

function renderRow() {
  return render(
    <ScrollRow labelledBy="t" heading={<h2 id="t">Categorias</h2>}>
      <a href="/a">A</a>
      <a href="/b">B</a>
    </ScrollRow>,
  );
}

describe('ScrollRow', () => {
  afterEach(() => vi.restoreAllMocks());

  it('é uma lista nomeada pelo título, um item por filho', () => {
    renderRow();

    expect(screen.getByRole('list', { name: 'Categorias' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('sem nada escondido, as duas setas ficam desabilitadas', () => {
    renderRow();

    expect(screen.getByRole('button', { name: 'Ver anteriores' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Ver próximos' })).toBeDisabled();
  });

  it('com mais itens à direita, "Ver próximos" rola a fileira', () => {
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(1000);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(400);
    const scrollBy = vi.fn();
    HTMLElement.prototype.scrollBy = scrollBy;
    renderRow();

    const proximos = screen.getByRole('button', { name: 'Ver próximos' });
    expect(proximos).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Ver anteriores' })).toBeDisabled();

    fireEvent.click(proximos);
    expect(scrollBy).toHaveBeenCalledWith(expect.objectContaining({ left: 320 }));
  });
});
