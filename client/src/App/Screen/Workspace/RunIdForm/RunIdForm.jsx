import { useState } from 'react';

import { InlineForm } from '../../../shared/InlineForm/InlineForm';
import { TextInput } from '../../../shared/TextInput/TextInput';
import { Button } from '../../../shared/Button/Button';
import { RUN_ID_PATTERN } from './RunIdForm.constants';

export function RunIdForm({ runId, onChange }) {
  const [value, setValue] = useState(runId);

  return (
    <InlineForm label="Run ID" inputId="run-id" onSubmit={() => onChange(value.trim())}>
      <TextInput
        id="run-id"
        required
        pattern={RUN_ID_PATTERN}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />

      <Button type="submit" variant="secondary">Показать</Button>
    </InlineForm>
  );
}
