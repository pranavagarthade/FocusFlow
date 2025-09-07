// src/contexts/RouteProtectionContext.tsx
import React, { createContext, useContext, useEffect, useState } from 'react';

interface Session {
  _id: string;
  task: string;
  duration: number;
  status: string;
  createdAt: string;
}

interface RouteRequirement {
  path: string;
  requiredSessions: number;
  requiredDuration: number; // in minutes
  requiredCompletedTasks: string[];
  isLocked: boolean;
}

interface RouteProtectionContextType {
  sessions: Session[];
  routeRequirements: RouteRequirement[];
  isRouteAccessible: (path: string) => boolean;
  getRouteProgress: (path: string) => {
    progress: number;
    requirementsText: string;
    isUnlocked: boolean;
  };
  refreshSessions: () => Promise<void>;
  loading: boolean;
}

const RouteProtectionContext = createContext<RouteProtectionContextType | undefined>(undefined);

export const useRouteProtection = () => {
  const context = useContext(RouteProtectionContext);
  if (!context) {
    throw new Error('useRouteProtection must be used within a RouteProtectionProvider');
  }
  return context;
};

interface RouteProtectionProviderProps {
  children: React.ReactNode;
}

export const RouteProtectionProvider: React.FC<RouteProtectionProviderProps> = ({ children }) => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  // Define route requirements - customize these based on your needs
  const routeRequirements: RouteRequirement[] = [
    {
      path: '/dashboard',
      requiredSessions: 0,
      requiredDuration: 0,
      requiredCompletedTasks: [],
      isLocked: false, // Always accessible
    },
    {
      path: '/advanced-analytics',
      requiredSessions: 5,
      requiredDuration: 120, // 2 hours
      requiredCompletedTasks: [],
      isLocked: true,
    },
    {
      path: '/premium-features',
      requiredSessions: 10,
      requiredDuration: 300, // 5 hours
      requiredCompletedTasks: ['Introduction Course', 'Basic Training'],
      isLocked: true,
    },
    {
      path: '/achievements',
      requiredSessions: 3,
      requiredDuration: 60, // 1 hour
      requiredCompletedTasks: [],
      isLocked: true,
    },
    {
      path: '/study-groups',
      requiredSessions: 7,
      requiredDuration: 180, // 3 hours
      requiredCompletedTasks: [],
      isLocked: true,
    },
    // Add more routes as needed
  ];

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/sessions');
      const data = await response.json();
      setSessions(data);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const getCompletedSessions = () => {
    return sessions.filter(session => session.status === 'completed');
  };

  const getTotalStudyDuration = () => {
    return getCompletedSessions().reduce((total, session) => total + session.duration, 0);
  };

  const getCompletedTaskNames = () => {
    return getCompletedSessions().map(session => session.task);
  };

  const isRouteAccessible = (path: string): boolean => {
    const requirement = routeRequirements.find(req => req.path === path);
    
    if (!requirement || !requirement.isLocked) {
      return true; // No requirements or not locked
    }

    const completedSessions = getCompletedSessions();
    const totalDuration = getTotalStudyDuration();
    const completedTasks = getCompletedTaskNames();

    // Check session count requirement
    if (completedSessions.length < requirement.requiredSessions) {
      return false;
    }

    // Check duration requirement
    if (totalDuration < requirement.requiredDuration) {
      return false;
    }

    // Check specific task completion requirements
    if (requirement.requiredCompletedTasks.length > 0) {
      const hasAllRequiredTasks = requirement.requiredCompletedTasks.every(requiredTask =>
        completedTasks.some(completedTask => 
          completedTask.toLowerCase().includes(requiredTask.toLowerCase())
        )
      );
      if (!hasAllRequiredTasks) {
        return false;
      }
    }

    return true;
  };

  const getRouteProgress = (path: string) => {
    const requirement = routeRequirements.find(req => req.path === path);
    
    if (!requirement || !requirement.isLocked) {
      return {
        progress: 100,
        requirementsText: 'Always accessible',
        isUnlocked: true,
      };
    }

    const completedSessions = getCompletedSessions();
    const totalDuration = getTotalStudyDuration();
    const completedTasks = getCompletedTaskNames();

    const sessionProgress = Math.min((completedSessions.length / requirement.requiredSessions) * 100, 100);
    const durationProgress = Math.min((totalDuration / requirement.requiredDuration) * 100, 100);
    
    let taskProgress = 100;
    if (requirement.requiredCompletedTasks.length > 0) {
      const completedRequiredTasks = requirement.requiredCompletedTasks.filter(requiredTask =>
        completedTasks.some(completedTask => 
          completedTask.toLowerCase().includes(requiredTask.toLowerCase())
        )
      ).length;
      taskProgress = (completedRequiredTasks / requirement.requiredCompletedTasks.length) * 100;
    }

    const overallProgress = Math.min((sessionProgress + durationProgress + taskProgress) / 3, 100);

    const requirements = [];
    if (completedSessions.length < requirement.requiredSessions) {
      requirements.push(`${completedSessions.length}/${requirement.requiredSessions} sessions`);
    }
    if (totalDuration < requirement.requiredDuration) {
      const hoursNeeded = Math.ceil((requirement.requiredDuration - totalDuration) / 60);
      requirements.push(`${Math.floor(totalDuration / 60)}h/${Math.floor(requirement.requiredDuration / 60)}h study time`);
    }
    if (requirement.requiredCompletedTasks.length > 0) {
      const remainingTasks = requirement.requiredCompletedTasks.filter(requiredTask =>
        !completedTasks.some(completedTask => 
          completedTask.toLowerCase().includes(requiredTask.toLowerCase())
        )
      );
      if (remainingTasks.length > 0) {
        requirements.push(`Complete: ${remainingTasks.join(', ')}`);
      }
    }

    const requirementsText = requirements.length > 0 
      ? `Requirements: ${requirements.join(' • ')}` 
      : 'All requirements met!';

    return {
      progress: Math.round(overallProgress),
      requirementsText,
      isUnlocked: isRouteAccessible(path),
    };
  };

  const refreshSessions = async () => {
    await fetchSessions();
  };

  const value: RouteProtectionContextType = {
    sessions,
    routeRequirements,
    isRouteAccessible,
    getRouteProgress,
    refreshSessions,
    loading,
  };

  return (
    <RouteProtectionContext.Provider value={value}>
      {children}
    </RouteProtectionContext.Provider>
  );
};