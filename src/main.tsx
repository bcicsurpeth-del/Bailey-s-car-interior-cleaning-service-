import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {SiteContentProvider} from './context/SiteContentContext';
import {ThemeProvider} from './context/ThemeContext';
import './index.css';

// Early listener for Google Maps Platform quota monitoring
declare global {
  interface Window {
    gm_authFailure?: () => void;
  }
}

if (typeof window !== 'undefined') {
  window.gm_authFailure = () => {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  };
  const origError = console.error;
  console.error = (...args: unknown[]) => {
    origError.apply(console, args);
    const msg = args.map((a) => String(a)).join(' ');
    if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  };
}

createRoot(document.getElementById('root')!).render(
  <ThemeProvider>
    <SiteContentProvider>
      <App />
    </SiteContentProvider>
  </ThemeProvider>,
);
