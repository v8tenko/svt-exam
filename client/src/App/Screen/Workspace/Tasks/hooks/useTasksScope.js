import { use } from 'react';

import { TasksContext } from '../Tasks.context';

export function useTasksScope() {
  return use(TasksContext);
}
