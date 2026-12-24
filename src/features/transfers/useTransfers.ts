import { useAuthorizedQuery } from '@/features/auth/useAuthorizedQuery';

import { adaptTransfer, isApiTransferList } from './transferAdapter';

/** Consulta las transferencias y las entrega ya adaptadas al modelo de la app. */
export function useTransfers() {
  const { state, ...query } = useAuthorizedQuery('/transferlist', isApiTransferList);

  return {
    ...query,
    state: state.status === 'success' ? { ...state, data: state.data.map(adaptTransfer) } : state,
  };
}
