import styles from './ErrorPage.module.css';
import { Link } from 'react-router';

const ErrorPage = function () {
  return (
    <div className={styles.error_page}>
      <h1>Hmm...this page doesn't exist.</h1>
      <Link to="/">Back to home</Link>
    </div>
  );
};

export default ErrorPage;
