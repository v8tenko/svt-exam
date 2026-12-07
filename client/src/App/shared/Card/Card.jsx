import clsx from 'clsx';

import styles from './Card.module.css';

export function Card({ as: Tag = 'div', className, ...props }) {
  return <Tag className={clsx(styles.card, className)} {...props} />;
}
