import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { BellezaManualApp } from './components/BellezaManualApp';

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <React.StrictMode>
      <BellezaManualApp />
    </React.StrictMode>
  );
}
