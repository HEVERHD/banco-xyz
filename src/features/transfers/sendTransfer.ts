import type { AuthorizedRequest } from '@/features/auth/AuthContext';
import { ApiError } from '@/services/api/client';

import type { TransferPayload } from './transferForm';

export async function sendTransfer(
  authorizedRequest: AuthorizedRequest,
  payload: TransferPayload,
): Promise<void> {
  const response = await authorizedRequest('/transfer', { method: 'POST', body: payload });

  // La API también puede informar el rechazo con 200 y status "error".
  const { status } = (response ?? {}) as { status?: unknown };
  if (status === 'error') throw new ApiError(400);
  if (status !== 'success') throw new ApiError(0);
}
