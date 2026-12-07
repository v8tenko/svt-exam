import { useState } from 'react';

import { InlineForm } from '../../../../shared/InlineForm/InlineForm';
import { TextInput } from '../../../../shared/TextInput/TextInput';
import { Button } from '../../../../shared/Button/Button';
import { TITLE_MAX_LENGTH } from '../Tasks.constants';
import { useCreateTask } from './hooks/useCreateTask';

export function AddTaskForm() {
  const [title, setTitle] = useState('');

  const createTask = useCreateTask();

  function handleSubmit() {
    createTask.mutate(title, {
      onSuccess: () => setTitle(''),
    });
  }

  return (
    <InlineForm
      label="Новое дело"
      inputId="new-title"
      error={createTask.error}
      onSubmit={handleSubmit}
    >
      <TextInput
        id="new-title"
        required
        maxLength={TITLE_MAX_LENGTH}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <Button type="submit" disabled={createTask.isPending}>
        Добавить
      </Button>
    </InlineForm>
  );
}
