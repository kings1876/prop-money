import {StrictMode} from 'react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import App from './App.tsx';
// Self-hosted fonts (font-display: swap), bundled by Vite instead of a render-blocking Google Fonts request.
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/space-grotesk';
import './index.css';

// Prerendered routes ship server-rendered HTML (scripts/prerender.ts); hydrate it. The SPA fallback
// (app.html) has an empty root and renders from scratch.
const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
