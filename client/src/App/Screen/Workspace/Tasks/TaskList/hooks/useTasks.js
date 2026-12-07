import { useQuery } from '@tanstack/react-query';

import { useApi } from '../../../Api/hooks/useApi';
import { useTasksScope } from '../../hooks/useTasksScope';

export function useTasks() {
  const api = useApi();

  const { runId, queryKey } = useTasksScope();

  return useQuery({
    queryKey,
    queryFn: () => api.listTasks(runId),
  });
}
