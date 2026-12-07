import { Button } from '../../../../../../shared/Button/Button';
import { useDeleteTask } from './hooks/useDeleteTask';

export function DeleteTaskButton({ task }) {
  const deleteTask = useDeleteTask();

  function handleClick() {
    if (confirm(`Удалить «${task.title}»?`)) {
      deleteTask.mutate(task.id);
    }
  }

  return (
    <Button
      variant="danger"
      title={deleteTask.error?.message}
      disabled={deleteTask.isPending}
      onClick={handleClick}
    >
      Удалить
    </Button>
  );
}
