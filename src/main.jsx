import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { applyDocumentBrand, redirectTarget } from './data/brands.js';
import './styles/tokens.css';
import './styles/site.css';
import './styles/evHero.css';

const redirect = redirectTarget(location.hostname);
if (redirect) location.replace(redirect + location.pathname + location.search + location.hash);
else applyDocumentBrand();

if (!redirect) createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
