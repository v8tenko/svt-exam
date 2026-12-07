import { ErrorMessage } from '../../../../shared/ErrorMessage/ErrorMessage';
import { TaskItem } from './TaskItem/TaskItem';
import { useTasks } from './hooks/useTasks';

import styles from './TaskList.module.css';

export function TaskList() {
  const { data: tasks, error, isPending } = useTasks();

  if (isPending) return <p className={styles.hint} role="status">Загрузка…</p>;

  if (error) return <ErrorMessage error={error} />;

  if (tasks.length === 0) return <p className={styles.hint} role="status">Дел пока нет</p>;

  return (
    <ul className={styles.list}>
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} />
      ))}
    </ul>
  );
}
