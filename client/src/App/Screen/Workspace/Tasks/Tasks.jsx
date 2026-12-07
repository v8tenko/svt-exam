import { useMemo } from 'react';

import { TasksContext } from './Tasks.context';
import { AddTaskForm } from './AddTaskForm/AddTaskForm';
import { TaskList } from './TaskList/TaskList';

export function Tasks({ runId }) {
  const scope = useMemo(
    () => ({ runId, queryKey: ['tasks', runId] }),
    [runId],
  );

  return (
    <TasksContext value={scope}>
      <AddTaskForm />

      <TaskList />
    </TasksContext>
  );
}
