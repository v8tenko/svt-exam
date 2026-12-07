import styles from './ErrorMessage.module.css';

export function ErrorMessage({ error }) {
  if (!error) return null;

  return (
    <p className={styles.error} role="alert">
      {typeof error === 'string' ? error : error.message}
    </p>
  );
}
