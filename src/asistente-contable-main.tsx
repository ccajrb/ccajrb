import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { AsistenteContableManualApp } from './components/AsistenteContableManualApp';

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <React.StrictMode>
      <AsistenteContableManualApp />
    </React.StrictMode>
  );
}
