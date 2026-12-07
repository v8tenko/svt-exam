import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { AuthProvider } from './Auth/Auth.provider';
import { Screen } from './Screen/Screen';
import { QUERY_CLIENT_OPTIONS } from './App.constants';

import styles from './App.module.css';

export function App() {
  const [queryClient] = useState(() => new QueryClient(QUERY_CLIENT_OPTIONS));

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <main className={styles.page}>
          <h1>Список дел</h1>

          <Screen />
        </main>
      </AuthProvider>
    </QueryClientProvider>
  );
}
