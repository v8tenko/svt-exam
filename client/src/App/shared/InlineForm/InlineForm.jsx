import { ErrorMessage } from '../ErrorMessage/ErrorMessage';

import styles from './InlineForm.module.css';

export function InlineForm({ label, inputId, error, onSubmit, children }) {
  function handleSubmit(event) {
    event.preventDefault();

    onSubmit();
  }

  return (
    <form onSubmit={handleSubmit}>
      <label className={styles.label} htmlFor={inputId}>{label}</label>

      <div className={styles.row}>{children}</div>

      <ErrorMessage error={error} />
    </form>
  );
}
