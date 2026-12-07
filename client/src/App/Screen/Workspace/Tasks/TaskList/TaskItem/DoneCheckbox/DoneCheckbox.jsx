import { useToggleDone } from './hooks/useToggleDone';

import styles from './DoneCheckbox.module.css';

export function DoneCheckbox({ task }) {
  const toggleDone = useToggleDone();

  return (
    <input
      type="checkbox"
      aria-label={`Выполнено: ${task.title}`}
      className={styles.checkbox}
      title={toggleDone.error?.message ?? 'Выполнено'}
      checked={task.done}
      disabled={toggleDone.isPending}
      onChange={(e) => toggleDone.mutate({ id: task.id, done: e.target.checked })}
    />
  );
}
