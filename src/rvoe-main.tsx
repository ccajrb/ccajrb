import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RvoeCoahuilaApp } from './components/RvoeCoahuilaApp';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RvoeCoahuilaApp />
  </StrictMode>,
);
