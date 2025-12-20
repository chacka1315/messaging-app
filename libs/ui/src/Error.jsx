import styles from './Styles.module.css';

export function Error({ error }) {
  if (!error) return null;
  return <p className={styles['input-error']}>{error}</p>;
}
