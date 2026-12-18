import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { SiteMediaProvider } from './context/SiteMediaContext.tsx';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SiteMediaProvider>
      <App />
    </SiteMediaProvider>
  </StrictMode>,
);
