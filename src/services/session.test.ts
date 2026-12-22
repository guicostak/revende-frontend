import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEYS } from '@/config';
import { browserSessionMarker } from '@/common/utils/storage';
import { session } from './session';

const SESSAO = { token: 'a', refreshToken: 'r', userId: 7, name: 'Ana', email: 'ana@exemplo.com' };

/** O que acontece ao fechar o navegador: o cookie de sessão some, o localStorage fica. */
const fecharNavegador = () => browserSessionMarker.remove();

describe('session — manter conectado', () => {
  beforeEach(() => {
    window.localStorage.clear();
    browserSessionMarker.remove();
  });

  it('desmarcado, fechar o navegador encerra a sessão e devolve o token para revogar', () => {
    session.save(SESSAO, false);
    fecharNavegador();

    expect(session.discardIfBrowserWasClosed()).toBe('r');
    expect(session.user()).toBeNull();
    expect(session.refreshToken()).toBeNull();
  });

  it('desmarcado, com o navegador ainda aberto (aba nova, recarregar), a sessão fica', () => {
    session.save(SESSAO, false);

    expect(session.discardIfBrowserWasClosed()).toBeNull();
    expect(session.user()).toEqual({ userId: 7, name: 'Ana', email: 'ana@exemplo.com' });
  });

  it('marcado, a sessão sobrevive a fechar o navegador', () => {
    session.save(SESSAO, true);
    fecharNavegador();

    expect(session.discardIfBrowserWasClosed()).toBeNull();
    expect(session.persistent()).toBe(true);
    expect(session.user()).not.toBeNull();
  });

  it('a renovação mantém a escolha do login', () => {
    session.save(SESSAO, true);
    session.save({ ...SESSAO, token: 'b', refreshToken: 's' });

    expect(session.persistent()).toBe(true);
    expect(session.refreshToken()).toBe('s');
  });

  it('sair apaga tudo, inclusive a escolha', () => {
    session.save(SESSAO, true);
    session.clear();

    expect(window.localStorage.getItem(STORAGE_KEYS.manterConectado)).toBeNull();
    expect(browserSessionMarker.exists()).toBe(false);
  });

  it('sem sessão, não há o que descartar', () => {
    expect(session.discardIfBrowserWasClosed()).toBeNull();
  });
});
