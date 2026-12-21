import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { CatalogoApp } from './components/CatalogoApp';

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <React.StrictMode>
      <CatalogoApp />
    </React.StrictMode>
  );
}
