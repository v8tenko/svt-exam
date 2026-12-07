import { useCallback, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { AuthContext } from './Auth.context';
import { TOKEN_STORAGE_KEY } from './Auth.constants';

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();

  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_STORAGE_KEY));
  const [error, setError] = useState(null);

  const login = useCallback((value) => {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, value);

    setError(null);
    setToken(value);
  }, []);

  const logout = useCallback((reason = null) => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);

    queryClient.clear();

    setError(reason);
    setToken(null);
  }, [queryClient]);

  const value = useMemo(
    () => ({ token, error, login, logout }),
    [token, error, login, logout],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
