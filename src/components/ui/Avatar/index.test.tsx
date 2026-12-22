import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Avatar } from '.';

const FOTO = 'https://images.unsplash.com/photo-1?w=160&h=160&fit=crop';

describe('Avatar', () => {
  it('com foto, mostra a foto sem texto alternativo — o nome já está escrito ao lado', () => {
    const { container } = render(<Avatar name="Lucas Martins" src={FOTO} />);
    const img = container.querySelector('img');

    expect(img).toHaveAttribute('alt', '');
    expect(container).not.toHaveTextContent('L');
  });

  it('sem foto, mostra a inicial escondida do leitor de tela', () => {
    const { container } = render(<Avatar name="bruno teixeira" src={null} />);
    const inicial = container.querySelector('[aria-hidden="true"]');

    expect(inicial).toHaveTextContent('B');
    expect(container.querySelector('img')).toBeNull();
  });

  it('foto que não carrega cai na inicial', () => {
    const { container } = render(<Avatar name="Juliana Santos" src={FOTO} />);
    fireEvent.error(container.querySelector('img')!);

    expect(container.querySelector('img')).toBeNull();
    expect(container).toHaveTextContent('J');
  });
});
