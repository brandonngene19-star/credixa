import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './style.css'
import ThemeProvider from "./context/ThemeContext";
import NotificationProvider from "./context/NotificationContext";

import AuthProvider from './context/AuthContext'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <App />
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>
)