import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { AsistenteEducativoManualApp } from './components/AsistenteEducativoManualApp';

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <React.StrictMode>
      <AsistenteEducativoManualApp />
    </React.StrictMode>
  );
}
