import { useState } from 'react';

import { ApiProvider } from './Api/Api.provider';
import { AuthorCard } from './AuthorCard/AuthorCard';
import { RunIdForm } from './RunIdForm/RunIdForm';
import { Tasks } from './Tasks/Tasks';
import { DEFAULT_RUN_ID } from './Workspace.constants';

import styles from './Workspace.module.css';

export function Workspace() {
  const [runId, setRunId] = useState(DEFAULT_RUN_ID);

  return (
    <ApiProvider>
      <header className={styles.toolbar}>
        <AuthorCard />
        <RunIdForm runId={runId} onChange={setRunId} />
      </header>

      <Tasks runId={runId} />
    </ApiProvider>
  );
}
