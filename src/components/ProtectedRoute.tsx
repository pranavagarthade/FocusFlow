// src/components/ProtectedRoute.tsx
import React from 'react';
import { useRouteProtection } from '../contexts/RouteProtectionContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  path: string;
  fallback?: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  path, 
  fallback 
}) => {
  const { isRouteAccessible, getRouteProgress } = useRouteProtection();

  if (isRouteAccessible(path)) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  return <RouteLockedScreen path={path} />;
};

interface RouteLockedScreenProps {
  path: string;
}

const RouteLockedScreen: React.FC<RouteLockedScreenProps> = ({ path }) => {
  const { getRouteProgress } = useRouteProtection();
  const { progress, requirementsText } = getRouteProgress(path);

  return (
    <div className="route-locked-container">
      <div className="route-locked-content">
        <div className="lock-icon">
          <svg 
            width="64" 
            height="64" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            className="lock-svg"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
            <circle cx="12" cy="16" r="1"/>
            <path d="m12 13 0 4"/>
            <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
          </svg>
        </div>
        
        <h2 className="lock-title">Content Locked</h2>
        <p className="lock-description">
          Complete more study sessions to unlock this feature
        </p>
        
        <div className="progress-section">
          <div className="progress-header">
            <span className="progress-label">Progress</span>
            <span className="progress-percentage">{progress}%</span>
          </div>
          <div className="progress-bar-container">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="requirements-section">
          <h3 className="requirements-title">Requirements</h3>
          <p className="requirements-text">{requirementsText}</p>
        </div>

        <div className="action-buttons">
          <button 
            className="start-session-btn"
            onClick={() => window.location.href = '/dashboard'}
          >
            Start Studying
          </button>
          <button 
            className="back-btn"
            onClick={() => window.history.back()}
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProtectedRoute;