import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { CobranzaApp } from './components/CobranzaApp';

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <React.StrictMode>
      <CobranzaApp />
    </React.StrictMode>
  );
}
