import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';
import '@fontsource/libre-baskerville/400.css';
import '@fontsource/libre-baskerville/700.css';
import '@xyflow/react/dist/style.css';
import './index.css';
import App from './App.tsx';
import { useGame } from './store/session';

// Dev-only handle for automated play-testing. Not included in production builds.
if (import.meta.env.DEV) (window as unknown as { __ov: typeof useGame }).__ov = useGame;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
