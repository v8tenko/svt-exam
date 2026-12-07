import { useTaskMutation } from '../../../../hooks/useTaskMutation';

export function useRenameTask() {
  return useTaskMutation((api, { id, title }) => api.updateTask(id, { title }));
}
