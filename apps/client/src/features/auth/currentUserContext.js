import { createContext, useContext } from 'react';

export const currentUserContext = createContext({
  user: null,
  setUser: () => {
    console.warn('The component is not wrapped in CurrentUserProvider.');
  },
});

export const useCurrentUserContext = () => useContext(currentUserContext);
