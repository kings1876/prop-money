// Server entry used at build time by scripts/prerender.ts: renders a route of the real app to HTML,
// so every page ships its full content (and links) before JavaScript runs. The browser hydrates it.
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppContent } from './App';

export const render = (url: string) =>
  renderToString(
    <StaticRouter location={url}>
      <AppContent />
    </StaticRouter>
  );
