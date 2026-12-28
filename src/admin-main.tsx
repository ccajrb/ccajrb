import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { StandaloneAdminApp } from './components/StandaloneAdminApp';
import { StandaloneErrorBoundary } from './components/StandaloneErrorBoundary';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StandaloneErrorBoundary title="el Área de Administración">
      <StandaloneAdminApp />
    </StandaloneErrorBoundary>
  </StrictMode>,
);
