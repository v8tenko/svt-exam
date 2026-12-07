import { useTaskMutation } from '../../../../hooks/useTaskMutation';

export function useDeleteTask() {
  return useTaskMutation((api, id) => api.deleteTask(id));
}
