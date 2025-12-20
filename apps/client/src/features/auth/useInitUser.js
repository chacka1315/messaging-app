import { useState, useEffect } from 'react';
import { useCurrentUserContext } from './currentUserContext';
import api from '@msgapp/api-client';

const useInitUser = function () {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { setUser } = useCurrentUserContext();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await api.get('users/me');
        setUser(data);
        setError(null);
      } catch (error) {
        setUser(null);
        setError(error.msg || 'A network error encountered.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchUser();
  }, [setUser]);

  return { isLoading, error };
};

export default useInitUser;
