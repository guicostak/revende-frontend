import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ScrollRow } from '.';

describe('ScrollRow', () => {
  it('é uma lista nomeada pelo título, um item por filho, sem setas', () => {
    render(
      <ScrollRow labelledBy="t" heading={<h2 id="t">Categorias</h2>}>
        <a href="/a">A</a>
        <a href="/b">B</a>
      </ScrollRow>,
    );

    expect(screen.getByRole('list', { name: 'Categorias' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
