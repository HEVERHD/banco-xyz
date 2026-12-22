import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { useAuth } from '@/features/auth/AuthContext';
import { ApiError } from '@/services/api/client';

import { isBalance, type Balance } from './balance';

type BalanceState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; balance: Balance };

export function useBalance() {
  const { authorizedRequest } = useAuth();
  const [state, setState] = useState<BalanceState>({ status: 'loading' });

  const load = useCallback(async () => {
    try {
      const response = await authorizedRequest('/balance', { method: 'GET' });
      if (!isBalance(response)) throw new ApiError(0);
      setState({ status: 'success', balance: response });
    } catch {
      setState({ status: 'error' });
    }
  }, [authorizedRequest]);

  // Al volver de una transferencia, hay que actualizar el saldo mostrado.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  function retry() {
    setState({ status: 'loading' });
    load();
  }

  return { state, retry };
}
