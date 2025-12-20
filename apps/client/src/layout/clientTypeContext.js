import { createContext } from 'react';
import { useContext } from 'react';

export const ClientTypeContext = createContext({
  clientType: null,
  setSidebarIsOpen: () => {},
  sidebarIsOpen: true,
});

export const useClientTypeContext = () => useContext(ClientTypeContext);
