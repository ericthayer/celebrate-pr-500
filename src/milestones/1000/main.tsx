import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Variable fonts for this page; see fonts.ts.
import '@fontsource-variable/unbounded';
import '@fontsource-variable/space-grotesk';
// Fluid root font size; the whole page scales from it.
import './fluid.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
