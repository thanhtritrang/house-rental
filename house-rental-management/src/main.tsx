// src/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// QUAN TRỌNG: Import Ant Design CSS trước
import 'antd/dist/reset.css';  // Ant Design v5 reset CSS
// Sau đó mới import custom CSS
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);