import { DoneCheckbox } from './DoneCheckbox/DoneCheckbox';
import { TitleEditor } from './TitleEditor/TitleEditor';
import { DeleteTaskButton } from './DeleteTaskButton/DeleteTaskButton';

import styles from './TaskItem.module.css';

export function TaskItem({ task }) {
  return (
    <li className={styles.item}>
      <DoneCheckbox task={task} />

      <TitleEditor key={task.title} task={task} />

      <DeleteTaskButton task={task} />
    </li>
  );
}
