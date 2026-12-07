import clsx from 'clsx';

import styles from './TextInput.module.css';

export function TextInput({ className, ...props }) {
  return <input className={clsx(styles.input, className)} {...props} />;
}
