import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/archivo/wdth.css';
import App from './App';
import './styles/index.css';

// Links to the old multi-page site (/#/experience) still land in the right place.
const oldRoutes: Record<string, string> = {
  '#/experience': '#experience',
  '#/projects': '#projects',
  '#/education': '#education',
  '#/blogs': '#writing'
};
const target = oldRoutes[window.location.hash];
if (target) history.replaceState(null, '', target);

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
