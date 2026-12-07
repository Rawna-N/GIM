import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Scroll the in-phone scroll container back to the top on every route change.
export default function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.querySelector('.app-main')?.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}
