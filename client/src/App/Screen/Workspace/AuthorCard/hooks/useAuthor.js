import { useQuery } from '@tanstack/react-query';

import { useApi } from '../../Api/hooks/useApi';

export function useAuthor() {
  const api = useApi();

  return useQuery({
    queryKey: ['author'],
    queryFn: () => api.getAuthor(),
    staleTime: Infinity,
  });
}
