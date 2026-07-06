import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AppProvider } from './context/AppContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { AuthProvider } from './contexts/AuthContext.jsx';
import { ReportProvider } from './context/ReportContext.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      {/* AuthProvider must wrap BrowserRouter so Navigate/useNavigate work inside AuthContext */}
      <BrowserRouter>
        <AuthProvider>
          <AppProvider>
            <ReportProvider>
              <App />
            </ReportProvider>
          </AppProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
);
