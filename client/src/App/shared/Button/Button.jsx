import clsx from 'clsx';

import styles from './Button.module.css';

export function Button({ variant = 'primary', type = 'button', className, ...props }) {
  return (
    <button
      type={type}
      className={clsx(styles.button, styles[variant], className)}
      {...props}
    />
  );
}
