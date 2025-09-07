// src/components/NavigationWithLocks.tsx
import React from 'react';
import { useRouteProtection } from '../contexts/RouteProtectionContext';
import './NavigationWithLocks.css';

interface NavigationItem {
  path: string;
  name: string;
  icon: string;
  description?: string;
}

const navigationItems: NavigationItem[] = [
  {
    path: '/dashboard',
    name: 'Dashboard',
    icon: '📊',
    description: 'Your study overview'
  },
  {
    path: '/achievements',
    name: 'Achievements',
    icon: '🏆',
    description: 'Track your milestones'
  },
  {
    path: '/advanced-analytics',
    name: 'Advanced Analytics',
    icon: '📈',
    description: 'Detailed progress insights'
  },
  {
    path: '/study-groups',
    name: 'Study Groups',
    icon: '👥',
    description: 'Collaborative learning'
  },
  {
    path: '/premium-features',
    name: 'Premium Features',
    icon: '⭐',
    description: 'Exclusive tools and content'
  },
];

const NavigationWithLocks: React.FC = () => {
  const { isRouteAccessible, getRouteProgress } = useRouteProtection();

  const handleNavClick = (path: string, isAccessible: boolean) => {
    if (isAccessible) {
      // Navigate to the route (replace with your routing logic)
      window.location.href = path;
    } else {
      // Show locked state or do nothing
      console.log(`Route ${path} is locked`);
    }
  };

  return (
    <nav className="navigation-container">
      <div className="navigation-header">
        <h2 className="nav-title">Features</h2>
        <p className="nav-subtitle">Complete sessions to unlock more features</p>
      </div>

      <div className="navigation-grid">
        {navigationItems.map((item) => {
          const isAccessible = isRouteAccessible(item.path);
          const { progress, requirementsText } = getRouteProgress(item.path);

          return (
            <div
              key={item.path}
              className={`nav-item ${!isAccessible ? 'locked' : 'unlocked'}`}
              onClick={() => handleNavClick(item.path, isAccessible)}
            >
              <div className="nav-item-header">
                <div className="nav-icon-container">
                  <span className="nav-icon">{item.icon}</span>
                  {!isAccessible && (
                    <div className="lock-overlay">
                      <svg 
                        width="16" 
                        height="16" 
                        viewBox="0 0 24 24" 
                        fill="currentColor"
                      >
                        <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9V6z"/>
                      </svg>
                    </div>
                  )}
                </div>
                
                <div className="nav-content">
                  <h3 className="nav-name">{item.name}</h3>
                  {item.description && (
                    <p className="nav-description">{item.description}</p>
                  )}
                </div>

                <div className="nav-status">
                  {isAccessible ? (
                    <div className="status-badge unlocked">
                      <span>✓</span>
                    </div>
                  ) : (
                    <div className="status-badge locked">
                      <span>{progress}%</span>
                    </div>
                  )}
                </div>
              </div>

              {!isAccessible && (
                <div className="progress-section">
                  <div className="mini-progress-bar">
                    <div 
                      className="mini-progress-fill" 
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="requirements-hint">{requirementsText}</p>
                </div>
              )}

              {isAccessible && (
                <div className="unlock-indicator">
                  <span className="unlock-text">Click to access</span>
                  <svg 
                    width="16" 
                    height="16" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M9 18l6-6-6-6"/>
                  </svg>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
};

export default NavigationWithLocks;