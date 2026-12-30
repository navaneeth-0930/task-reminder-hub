import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { androidBridge } from './services/androidBridge';
import './styles/index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);

if (
  'serviceWorker' in navigator &&
  import.meta.env.PROD &&
  !androidBridge.isAvailable()
) {
  navigator.serviceWorker.register('./sw.js');
}
