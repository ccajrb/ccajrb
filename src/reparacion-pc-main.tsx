import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { ReparacionPcManualApp } from './components/ReparacionPcManualApp';

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <React.StrictMode>
      <ReparacionPcManualApp />
    </React.StrictMode>
  );
}
