import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { ApiError } from '@/services/api/client';

import { useAuth } from './AuthContext';

type QueryState<T> = { status: 'loading' } | { status: 'error' } | { status: 'success'; data: T };

/**
 * Consulta la API cada vez que la pantalla recibe el foco, para mostrar datos
 * al día después de una transferencia. `isValid` debe ser una función estable.
 */
export function useAuthorizedQuery<T>(path: string, isValid: (value: unknown) => value is T) {
  const { authorizedRequest } = useAuth();
  const [state, setState] = useState<QueryState<T>>({ status: 'loading' });

  const load = useCallback(async () => {
    try {
      const data = await authorizedRequest(path, { method: 'GET' });
      if (!isValid(data)) throw new ApiError(0);
      setState({ status: 'success', data });
    } catch {
      setState({ status: 'error' });
    }
  }, [authorizedRequest, path, isValid]);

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
