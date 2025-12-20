import { useMemo, useState } from 'react';
import { currentUserContext } from './currentUserContext';

const CurrentUserProvider = function ({ children }) {
  const [user, setUser] = useState(null);

  const contextValue = useMemo(() => {
    return { user, setUser };
  }, [user, setUser]);

  return (
    <currentUserContext.Provider value={contextValue}>
      {children}
    </currentUserContext.Provider>
  );
};

export default CurrentUserProvider;
