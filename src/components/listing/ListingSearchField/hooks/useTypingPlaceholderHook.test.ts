import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useTypingPlaceholderHook } from './useTypingPlaceholderHook';

describe('useTypingPlaceholderHook', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('começa com o primeiro exemplo inteiro, apaga e digita o seguinte', () => {
    const { result } = renderHook(() => useTypingPlaceholderHook(['rock', 'teatro'], true));
    expect(result.current).toBe('rock');

    // Segura o exemplo e apaga letra por letra.
    act(() => vi.advanceTimersByTime(1600));
    for (let i = 0; i < 4; i++) act(() => vi.advanceTimersByTime(40));
    expect(result.current).toBe('');

    // Passa para o próximo e digita.
    act(() => vi.advanceTimersByTime(40));
    for (let i = 0; i < 3; i++) act(() => vi.advanceTimersByTime(80));
    expect(result.current).toBe('tea');
  });

  it('fica parado quando o campo está em foco ou preenchido', () => {
    const { result } = renderHook(() => useTypingPlaceholderHook(['rock', 'teatro'], false));
    act(() => vi.advanceTimersByTime(10000));
    expect(result.current).toBe('rock');
  });

  it('não anima para quem pediu menos movimento', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const { result } = renderHook(() => useTypingPlaceholderHook(['rock', 'teatro'], true));
    act(() => vi.advanceTimersByTime(10000));
    expect(result.current).toBe('rock');
  });
});
