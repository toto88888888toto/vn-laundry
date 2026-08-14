import React from 'react';
import ReactDOM from 'react-dom/client';
import './i18n.js';
import './index.css';
import App from './App.jsx';

import { SettingsProvider } from './context/SettingsContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { AdminAuthProvider } from './context/AdminAuthContext.jsx';
import { BookingProvider } from './context/BookingContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ToastProvider>
      <SettingsProvider>
        <AuthProvider>
          <AdminAuthProvider>
            <BookingProvider>
              <App />
            </BookingProvider>
          </AdminAuthProvider>
        </AuthProvider>
      </SettingsProvider>
    </ToastProvider>
  </React.StrictMode>
);
