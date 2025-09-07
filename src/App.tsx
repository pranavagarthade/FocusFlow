import { BrowserRouter as Router, Routes, Route, NavLink } from "react-router-dom";
import { useState, useEffect } from "react";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import "./App.css";

function App() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Check localStorage or default to light mode
    const saved = localStorage.getItem('focusflow-theme');
    return saved === 'dark';
  });
  
  const [showSettings, setShowSettings] = useState(false);

  // Apply theme to document
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark-theme');
      localStorage.setItem('focusflow-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark-theme');
      localStorage.setItem('focusflow-theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const toggleSettings = () => {
    setShowSettings(!showSettings);
  };

  const closeSettings = () => {
    setShowSettings(false);
  };

  return (
    <Router>
      <div className="app-container">
        {/* Top Navigation Bar */}
        <nav className="nav-bar">
          <div className="nav-brand">
            <div className="logo-container">
              <div className="focus-indicator"></div>
              <h2 className="brand-title">FocusFlow</h2>
            </div>
            <span className="brand-subtitle">Study & Productivity Hub</span>
          </div>

          <div className="nav-links">
            <NavLink
              to="/"
              className={({ isActive }) => 
                isActive ? "nav-link nav-link-active" : "nav-link"
              }
            >
              <span className="nav-icon">🏠</span>
              Home
            </NavLink>

            <NavLink
              to="/dashboard"
              className={({ isActive }) => 
                isActive ? "nav-link nav-link-active" : "nav-link"
              }
            >
              <span className="nav-icon">📊</span>
              Dashboard
            </NavLink>
          </div>

          {/* Focus Status Indicator */}
          <div className="focus-status">
            <div className="status-dot"></div>
            <span className="status-text">Ready to Focus</span>
          </div>
        </nav>

        {/* Main Content Area */}
        <main className="main-content">
          <div className="content-wrapper">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/dashboard" element={<Dashboard />} />
            </Routes>
          </div>
        </main>

        {/* Settings Panel */}
        {showSettings && (
          <div className="settings-overlay" onClick={closeSettings}>
            <div className="settings-panel" onClick={(e) => e.stopPropagation()}>
              <div className="settings-header">
                <h3>Settings</h3>
                <button 
                  className="close-btn" 
                  onClick={closeSettings}
                  aria-label="Close settings"
                >
                  ✕
                </button>
              </div>
              
              <div className="settings-content">
                <div className="setting-item">
                  <div className="setting-info">
                    <label htmlFor="theme-toggle" className="setting-label">Theme</label>
                    <span className="setting-description">
                      Switch between light and dark mode
                    </span>
                  </div>
                  <div className="theme-toggle-container">
                    <span className="theme-label">☀️</span>
                    <button
                      id="theme-toggle"
                      className={`theme-toggle ${isDarkMode ? 'dark' : 'light'}`}
                      onClick={toggleTheme}
                      aria-label={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
                    >
                      <div className="toggle-slider"></div>
                    </button>
                    <span className="theme-label">🌙</span>
                  </div>
                </div>

                <div className="setting-item">
                  <div className="setting-info">
                    <span className="setting-label">Current Theme</span>
                    <span className="setting-description">
                      {isDarkMode ? 'Dark Mode - Easy on the eyes' : 'Light Mode - Bright and clear'}
                    </span>
                  </div>
                  <div className="current-theme-indicator">
                    <span className={`theme-indicator ${isDarkMode ? 'dark' : 'light'}`}>
                      {isDarkMode ? '🌙' : '☀️'}
                    </span>
                  </div>
                </div>

                <div className="setting-item">
                  <div className="setting-info">
                    <span className="setting-label">Quick Actions</span>
                    <span className="setting-description">
                      Keyboard shortcut: Ctrl/Cmd + Shift + T
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Minimal Footer */}
        <footer className="footer">
          <div className="footer-content">
            <span>Built for focused learning and productivity</span>
            <div className="footer-actions">
              <button className="minimal-btn" onClick={toggleSettings}>
                <span className="btn-icon">⚙️</span>
                Settings
              </button>
              <button className="minimal-btn">
                <span className="btn-icon">❓</span>
                Help
              </button>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;

// // src/App.tsx
// import React from 'react';
// import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
// import { RouteProtectionProvider } from './contexts/RouteProtectionContext';
// import ProtectedRoute from './components/ProtectedRoute';
// import NavigationWithLocks from './components/NavigationWithLocks';
// import ProfessionalDashboard from './components/Dashboard';

// // Import your other components
// import AdvancedAnalytics from './pages/AdvancedAnalytics';
// import PremiumFeatures from './pages/PremiumFeatures';
// import Achievements from './pages/Achievements';
// import StudyGroups from './pages/StudyGroups';

// function App() {
//   return (
//     <RouteProtectionProvider>
//       <Router>
//         <div className="App">
//           <NavigationWithLocks />
          
//           <Routes>
//             <Route path="/dashboard" element={<ProfessionalDashboard />} />
            
//             <Route 
//               path="/achievements" 
//               element={
//                 <ProtectedRoute path="/achievements">
//                   <Achievements />
//                 </ProtectedRoute>
//               } 
//             />
            
//             <Route 
//               path="/advanced-analytics" 
//               element={
//                 <ProtectedRoute path="/advanced-analytics">
//                   <AdvancedAnalytics />
//                 </ProtectedRoute>
//               } 
//             />
            
//             <Route 
//               path="/study-groups" 
//               element={
//                 <ProtectedRoute path="/study-groups">
//                   <StudyGroups />
//                 </ProtectedRoute>
//               } 
//             />
            
//             <Route 
//               path="/premium-features" 
//               element={
//                 <ProtectedRoute path="/premium-features">
//                   <PremiumFeatures />
//                 </ProtectedRoute>
//               } 
//             />
            
//             <Route path="/" element={<ProfessionalDashboard />} />
//           </Routes>
//         </div>
//       </Router>
//     </RouteProtectionProvider>
//   );
// }

// export default App;