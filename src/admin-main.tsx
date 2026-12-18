import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { StandaloneAdminApp } from './components/StandaloneAdminApp';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StandaloneAdminApp />
  </StrictMode>,
);
