import styles from './styles/App.module.css';
import { Outlet } from 'react-router';
import Navbar from './layout/navbar/Navbar';
import { useCurrentUserContext } from './features/auth/currentUserContext';
import useInitUser from './features/auth/useInitUser';
import { PulseLoader } from '@msgapp/ui';
import ClientTypeProvider from './layout/ClientTypeProvider';

function App() {
  const { user } = useCurrentUserContext();
  const { isLoading, error } = useInitUser();

  if (isLoading) {
    return (
      <div className={styles.loading}>
        <PulseLoader color="#fff" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.error}>
        <h1>Oops</h1>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <>
      {user && (
        <div className={styles['app-layout']}>
          <main>
            <ClientTypeProvider>
              <Navbar />
              <Outlet />
            </ClientTypeProvider>
          </main>
        </div>
      )}
    </>
  );
}

export default App;
