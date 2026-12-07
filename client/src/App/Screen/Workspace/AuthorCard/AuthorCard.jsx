import { useAuth } from '../../../Auth/hooks/useAuth';
import { Button } from '../../../shared/Button/Button';
import { ErrorMessage } from '../../../shared/ErrorMessage/ErrorMessage';
import { useAuthor } from './hooks/useAuthor';

import styles from './AuthorCard.module.css';

export function AuthorCard() {
  const { logout } = useAuth();

  const { data: author, error, isPending } = useAuthor();

  return (
    <div className={styles.account}>
      <div>
        {isPending && <span className={styles.caption}>Загрузка…</span>}

        {author && (
          <>
            <strong>{author.fullName}</strong>
            <div className={styles.caption}>{author.login}</div>
          </>
        )}

        <ErrorMessage error={error} />
      </div>

      <Button variant="secondary" onClick={() => logout()}>
        Выйти
      </Button>
    </div>
  );
}
