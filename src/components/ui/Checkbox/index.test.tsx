import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox } from '.';

describe('Checkbox', () => {
  it('clicar no rótulo marca a caixa', () => {
    const onChange = vi.fn();
    render(<Checkbox label="Manter conectado" checked={false} onChange={onChange} />);

    fireEvent.click(screen.getByText('Manter conectado'));

    expect(onChange).toHaveBeenCalled();
    expect(screen.getByRole('checkbox', { name: 'Manter conectado' })).not.toBeChecked();
  });
});
