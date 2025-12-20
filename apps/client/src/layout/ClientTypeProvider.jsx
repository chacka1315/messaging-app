import { ClientTypeContext } from './clientTypeContext';
import { useEffect, useMemo, useState } from 'react';

function ClientTypeProvider({ children }) {
  const clientWidth = window.innerWidth > 1000 ? 'laptop' : 'mobile';
  const [clientType, setClientType] = useState(clientWidth);
  const [sidebarIsOpen, setSidebarIsOpen] = useState(true);

  useEffect(() => {
    const updateClientType = () => {
      setClientType(window.innerWidth > 1000 ? 'laptop' : 'mobile');
    };

    window.addEventListener('resize', updateClientType);

    return () => {
      window.removeEventListener('resize', updateClientType);
    };
  }, []);

  const contextValue = useMemo(
    () => ({
      clientType,
      sidebarIsOpen,
      setSidebarIsOpen,
    }),
    [clientType, sidebarIsOpen],
  );

  return (
    <ClientTypeContext.Provider value={contextValue}>
      {children}
    </ClientTypeContext.Provider>
  );
}

export default ClientTypeProvider;
