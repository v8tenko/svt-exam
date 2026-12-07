import { useTaskMutation } from '../../../../hooks/useTaskMutation';

export function useToggleDone() {
  return useTaskMutation((api, { id, done }) => api.updateTask(id, { done }));
}
