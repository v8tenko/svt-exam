import { useState } from 'react';
import clsx from 'clsx';

import { TextInput } from '../../../../../../shared/TextInput/TextInput';
import { Button } from '../../../../../../shared/Button/Button';
import { ErrorMessage } from '../../../../../../shared/ErrorMessage/ErrorMessage';
import { TITLE_MAX_LENGTH } from '../../../Tasks.constants';
import { useRenameTask } from './hooks/useRenameTask';

import styles from './TitleEditor.module.css';

export function TitleEditor({ task }) {
  const [title, setTitle] = useState(task.title);

  const renameTask = useRenameTask();

  const changed = title.trim() !== task.title;

  function handleSubmit(event) {
    event.preventDefault();

    renameTask.mutate({ id: task.id, title });
  }

  return (
    <form className={styles.editor} onSubmit={handleSubmit}>
      <div className={styles.row}>
        <TextInput
          className={clsx(task.done && styles.done)}
          aria-label="Название дела"
          required
          maxLength={TITLE_MAX_LENGTH}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <Button type="submit" variant="secondary" disabled={!changed || renameTask.isPending}>
          Сохранить
        </Button>
      </div>

      <ErrorMessage error={renameTask.error} />
    </form>
  );
}
