import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { Cidade } from '@/types';

const cidades = vi.fn<() => Promise<Cidade[]>>();
vi.mock('@/services', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services')>();
  return { ...actual, localidadeService: { ...actual.localidadeService, cidades: () => cidades() } };
});

const { CidadeField } = await import('.');

const CIDADES: Cidade[] = [
  { id: 2201903, nome: 'Bom Jesus', uf: 'PI' },
  { id: 2501906, nome: 'Bom Jesus', uf: 'PB' },
  { id: 3509502, nome: 'Campinas', uf: 'SP' },
  { id: 3550308, nome: 'São Paulo', uf: 'SP' },
];

function CidadeComEstado() {
  const [cidade, setCidade] = useState('');
  return (
    <>
      <CidadeField value={cidade} onChange={setCidade} />
      <button type="button">Outro campo</button>
    </>
  );
}

describe('CidadeField', () => {
  it('só busca a lista quando alguém entra no campo', async () => {
    cidades.mockResolvedValue(CIDADES);
    render(<CidadeComEstado />);
    expect(cidades).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('combobox', { name: 'Cidade' }));
    await waitFor(() => expect(cidades).toHaveBeenCalledTimes(1));
  });

  it('sugere com a UF, o que separa homônimos', async () => {
    cidades.mockResolvedValue(CIDADES);
    render(<CidadeComEstado />);

    await userEvent.type(screen.getByRole('combobox', { name: 'Cidade' }), 'bom j');
    const options = await screen.findAllByRole('option');
    expect(options.map((option) => option.textContent)).toEqual(['Bom JesusPI', 'Bom JesusPB']);
  });

  it('troca o digitado pela grafia oficial ao sair do campo', async () => {
    cidades.mockResolvedValue(CIDADES);
    render(<CidadeComEstado />);
    const input = screen.getByRole('combobox', { name: 'Cidade' });

    await userEvent.click(input);
    await waitFor(() => expect(cidades).toHaveBeenCalled());
    await userEvent.type(input, 'sao paulo');
    await userEvent.click(screen.getByRole('button', { name: 'Outro campo' }));

    expect(input).toHaveValue('São Paulo');
  });

  it('avisa, depois de sair do campo, quando o texto não é município', async () => {
    cidades.mockResolvedValue(CIDADES);
    render(<CidadeComEstado />);
    const input = screen.getByRole('combobox', { name: 'Cidade' });

    await userEvent.click(input);
    await waitFor(() => expect(cidades).toHaveBeenCalled());
    await userEvent.type(input, 'Sampa');
    expect(screen.queryByText('Escolha uma cidade da lista.')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Outro campo' }));
    expect(screen.getByText('Escolha uma cidade da lista.')).toBeInTheDocument();
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('sem a lista, avisa e deixa digitar', async () => {
    cidades.mockRejectedValue(new Error('fora do ar'));
    render(<CidadeComEstado />);
    const input = screen.getByRole('combobox', { name: 'Cidade' });

    await userEvent.type(input, 'Campinas');
    expect(await screen.findByText(/Digite o nome/)).toBeInTheDocument();
    expect(input).toHaveValue('Campinas');
  });
});
