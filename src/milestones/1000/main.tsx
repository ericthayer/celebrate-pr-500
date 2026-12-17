import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Variable fonts for this page; see fonts.ts.
import '@fontsource-variable/unbounded';
import '@fontsource-variable/space-grotesk';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
