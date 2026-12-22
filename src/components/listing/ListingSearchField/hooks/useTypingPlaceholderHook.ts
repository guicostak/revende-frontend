'use client';

import { useEffect, useState } from 'react';

const TYPE_MS = 80;
const DELETE_MS = 40;
const HOLD_MS = 1600;

/**
 * Placeholder que digita e apaga exemplos de busca, um por vez (o padrão da Enjoei).
 * Mostra o que dá para buscar sem ocupar espaço com texto de ajuda.
 *
 * Para quando `active` é `false` (campo em foco ou já preenchido) e não anima para
 * quem pediu menos movimento no sistema: aí fica o primeiro exemplo inteiro. O nome
 * acessível do campo é o `aria-label`, fixo — o leitor de tela não ouve a digitação.
 */
export function useTypingPlaceholderHook(examples: readonly string[], active: boolean): string {
  const [index, setIndex] = useState(0);
  const [length, setLength] = useState(examples[0]?.length ?? 0);
  // Começa com o primeiro exemplo inteiro (é o que vem do servidor) e segura antes de apagar.
  const [deleting, setDeleting] = useState(false);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    setAnimate(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (!animate || !active || examples.length === 0) return;
    const word = examples[index];
    let delay = deleting ? DELETE_MS : TYPE_MS;
    if (!deleting && length === word.length) delay = HOLD_MS;

    const timer = window.setTimeout(() => {
      if (!deleting && length === word.length) {
        setDeleting(true);
      } else if (deleting && length === 0) {
        setDeleting(false);
        setIndex((current) => (current + 1) % examples.length);
      } else {
        setLength((current) => current + (deleting ? -1 : 1));
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [animate, active, deleting, examples, index, length]);

  return examples[index]?.slice(0, length) ?? '';
}
