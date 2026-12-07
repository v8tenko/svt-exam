import { useTaskMutation } from '../../hooks/useTaskMutation';
import { useTasksScope } from '../../hooks/useTasksScope';

export function useCreateTask() {
  const { runId } = useTasksScope();

  return useTaskMutation((api, title) => api.createTask({ title, runId }));
}
