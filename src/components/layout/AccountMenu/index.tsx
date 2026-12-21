'use client';

import { ROUTES } from '@/common/constants';
import { firstName } from '@/common/utils';
import { Icon, Popover, PopoverItem } from '@/components/ui';

interface AccountMenuProps {
  name: string;
  onLogout: () => void;
}

/**
 * Menu de quem está logado. Junta as ações da conta num botão só, para o
 * header caber em 375px sem esconder nada.
 */
export function AccountMenu({ name, onLogout }: AccountMenuProps) {
  const first = firstName(name);

  return (
    <Popover
      align="end"
      width="sm"
      triggerLabel={`Conta de ${first}`}
      trigger={
        <>
          <span
            aria-hidden="true"
            className="grid h-8 w-8 place-items-center rounded-full bg-selected text-sm font-bold text-brand-700"
          >
            {first.charAt(0).toUpperCase()}
          </span>
          <span className="hidden max-w-32 truncate md:inline">{first}</span>
          <Icon name="chevron-down" size="sm" className="text-muted" />
        </>
      }
    >
      {(close) => (
        <nav aria-label="Conta">
          <p className="truncate px-3 py-2 text-sm text-muted">Olá, {first}</p>
          <ul>
            <li>
              <PopoverItem href={ROUTES.myListings} onSelect={close}>
                Meus anúncios
              </PopoverItem>
            </li>
            <li>
              <PopoverItem href={ROUTES.createListing} onSelect={close}>
                Anunciar ingresso
              </PopoverItem>
            </li>
            <li className="mt-1 border-t border-line pt-1">
              <PopoverItem
                onSelect={() => {
                  close();
                  onLogout();
                }}
              >
                Sair
              </PopoverItem>
            </li>
          </ul>
        </nav>
      )}
    </Popover>
  );
}
