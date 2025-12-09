import { useEffect } from 'react';

const Title = function ({ children }) {
  useEffect(() => {
    document.title = `${children} | iChat`;
  }, [children]);

  return null;
};

export default Title;
