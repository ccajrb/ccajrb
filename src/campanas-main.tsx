import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { StandaloneCampaignsApp } from './components/StandaloneCampaignsApp';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StandaloneCampaignsApp />
  </StrictMode>,
);
