import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useApi } from '../../Api/hooks/useApi';
import { useTasksScope } from './useTasksScope';

export function useTaskMutation(mutate) {
  const api = useApi();
  const queryClient = useQueryClient();

  const { queryKey } = useTasksScope();

  return useMutation({
    mutationFn: (variables) => mutate(api, variables),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });
}
