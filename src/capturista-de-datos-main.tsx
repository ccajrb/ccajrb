import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { CapturistaManualApp } from './components/CapturistaManualApp';

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <React.StrictMode>
      <CapturistaManualApp />
    </React.StrictMode>
  );
}
