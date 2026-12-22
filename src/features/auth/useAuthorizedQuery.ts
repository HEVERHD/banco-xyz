import { useIsFocused } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { ApiError } from '@/services/api/client';

import { authorizedRequest } from './authorizedRequest';

type QueryState<T> = { status: 'loading' } | { status: 'error' } | { status: 'success'; data: T };

/**
 * Consulta la API cada vez que la pantalla recibe el foco, para mostrar datos
 * al día después de una transferencia. `isValid` debe ser una función estable.
 */
export function useAuthorizedQuery<T>(path: string, isValid: (value: unknown) => value is T) {
  const isFocused = useIsFocused();
  const [state, setState] = useState<QueryState<T>>({ status: 'loading' });
  const [isRefreshing, setIsRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await authorizedRequest(path, { method: 'GET' });
      if (!isValid(data)) throw new ApiError(0);
      setState({ status: 'success', data });
    } catch {
      setState({ status: 'error' });
    }
  }, [path, isValid]);

  // No se usa useFocusEffect: tras el login, Expo Router puede montar la pantalla
  // antes de registrar su ruta, y ese hook nunca llega a ejecutar la consulta.
  useEffect(() => {
    if (isFocused) load();
  }, [isFocused, load]);

  function retry() {
    setState({ status: 'loading' });
    load();
  }

  /** Vuelve a consultar sin ocultar los datos actuales. */
  async function refresh() {
    setIsRefreshing(true);
    await load();
    setIsRefreshing(false);
  }

  return { state, retry, refresh, isRefreshing };
}
