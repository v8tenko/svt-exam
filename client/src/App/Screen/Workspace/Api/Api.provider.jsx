import { useMemo } from 'react';

import { useAuth } from '../../../Auth/hooks/useAuth';
import { ApiClient } from './Api.client';
import { ApiContext } from './Api.context';

export function ApiProvider({ children }) {
  const { token, logout } = useAuth();

  const api = useMemo(() => {
    const onUnauthorized = () => logout('Неверный токен');

    return new ApiClient({ token, onUnauthorized });
  }, [token, logout]);

  return <ApiContext value={api}>{children}</ApiContext>;
}
