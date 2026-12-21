import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Eyebrow } from './index';

describe('Eyebrow', () => {
  it('aplica o papel tipográfico e a cor de texto da marca', () => {
    render(<Eyebrow>Show</Eyebrow>);
    const label = screen.getByText('Show');
    expect(label).toHaveClass('text-eyebrow', 'uppercase', 'text-brand-700');
  });
});
