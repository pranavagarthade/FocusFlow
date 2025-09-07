import { useEffect, useState } from "react";
import "./Dashboard.css";

interface Session {
  _id: string;
  task: string;
  duration: number;
  status: string;
  createdAt: string;
}

interface DayData {
  date: string;
  totalMinutes: number;
  completedSessions: number;
  totalSessions: number;
  sessions: Session[];
}

export default function ProfessionalDashboard() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'7days' | '30days' | 'all'>('7days');
  const [expandedDay, setExpandedDay] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSessions() {
      try {
        const res = await fetch("http://localhost:5000/api/sessions");
        const data = await res.json();
        setSessions(data);
      } catch (err) {
        console.error("Error fetching sessions:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchSessions();
  }, []);

  // Update session status
  async function updateStatus(id: string, newStatus: string) {
    try {
      const res = await fetch(`http://localhost:5000/api/sessions/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) throw new Error("Failed to update status");
      const updated = await res.json();

      setSessions((prev) =>
        prev.map((s) => (s._id === id ? { ...s, status: updated.status } : s))
      );
    } catch (err) {
      console.error("Error updating status:", err);
    }
  }

  // Group sessions by day
  const groupSessionsByDay = (sessions: Session[], days: number | null = null): DayData[] => {
    const today = new Date();
    const filteredSessions = days 
      ? sessions.filter(session => {
          const sessionDate = new Date(session.createdAt);
          const daysDiff = Math.floor((today.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24));
          return daysDiff < days;
        })
      : sessions;

    const grouped = filteredSessions.reduce((acc, session) => {
      const date = new Date(session.createdAt).toDateString();
      
      if (!acc[date]) {
        acc[date] = {
          date,
          totalMinutes: 0,
          completedSessions: 0,
          totalSessions: 0,
          sessions: [],
        };
      }
      
      acc[date].sessions.push(session);
      acc[date].totalSessions++;
      
      if (session.status === 'completed') {
        acc[date].completedSessions++;
        acc[date].totalMinutes += session.duration;
      }
      
      return acc;
    }, {} as Record<string, DayData>);

    return Object.values(grouped)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const getFilteredData = () => {
    switch (selectedPeriod) {
      case '7days':
        return groupSessionsByDay(sessions, 7);
      case '30days':
        return groupSessionsByDay(sessions, 30);
      case 'all':
        return groupSessionsByDay(sessions);
      default:
        return groupSessionsByDay(sessions, 7);
    }
  };

  const dailyData = getFilteredData();

  // Calculate overall stats for the period
  const totalStudyMinutes = dailyData.reduce((sum, day) => sum + day.totalMinutes, 0);
  const totalStudyHours = Math.floor(totalStudyMinutes / 60);
  const remainingMinutes = totalStudyMinutes % 60;
  const averageDaily = dailyData.length > 0 ? totalStudyMinutes / dailyData.length : 0;
  const avgHours = Math.floor(averageDaily / 60);
  const avgMins = Math.floor(averageDaily % 60);
  const totalCompletedSessions = dailyData.reduce((sum, day) => sum + day.completedSessions, 0);

  // Get today's data
  const todayData = dailyData.find(day => {
    const today = new Date().toDateString();
    return new Date(day.date).toDateString() === today;
  });

  const todayMinutes = todayData?.totalMinutes || 0;
  const todayHours = Math.floor(todayMinutes / 60);
  const todayMins = todayMinutes % 60;

  // Format time display
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    } else {
      const month = date.toLocaleDateString('en-US', { month: 'short' });
      const day = date.getDate();
      return `${month} ${day}`;
    }
  };

  // Calculate progress percentage (based on 4 hour daily goal)
  const getProgressPercentage = (minutes: number) => {
    const percentage = Math.min((minutes / 240) * 100, 100);
    return Math.round(percentage);
  };

  // Toggle expanded state for a day
  const toggleExpanded = (date: string) => {
    setExpandedDay(expandedDay === date ? null : date);
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading your progress...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-left">
          <h1 className="dashboard-title">Study Analytics</h1>
          <p className="dashboard-subtitle">Track your progress and build consistent habits</p>
        </div>
        
        <div className="period-tabs">
          <button
            className={`period-tab ${selectedPeriod === '7days' ? 'active' : ''}`}
            onClick={() => setSelectedPeriod('7days')}
          >
            7D
          </button>
          <button
            className={`period-tab ${selectedPeriod === '30days' ? 'active' : ''}`}
            onClick={() => setSelectedPeriod('30days')}
          >
            30D
          </button>
          <button
            className={`period-tab ${selectedPeriod === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedPeriod('all')}
          >
            All
          </button>
        </div>
      </div>

      {/* Compact Stats Grid */}
      <div className="stats-grid">
        <div className="stat-item primary">
          <div className="stat-value">
            {todayHours > 0 ? `${todayHours}h ${todayMins}m` : `${todayMins}m`}
          </div>
          <div className="stat-label">Today</div>
          <div className="stat-icon">🎯</div>
        </div>

        <div className="stat-item">
          <div className="stat-value">
            {totalStudyHours > 0 ? `${totalStudyHours}h ${remainingMinutes}m` : `${remainingMinutes}m`}
          </div>
          <div className="stat-label">Total</div>
          <div className="stat-icon">📊</div>
        </div>

        <div className="stat-item">
          <div className="stat-value">
            {avgHours > 0 ? `${avgHours}h ${avgMins}m` : `${avgMins}m`}
          </div>
          <div className="stat-label">Avg/Day</div>
          <div className="stat-icon">📈</div>
        </div>

        <div className="stat-item">
          <div className="stat-value">{totalCompletedSessions}</div>
          <div className="stat-label">Sessions</div>
          <div className="stat-icon">✅</div>
        </div>
      </div>

      {/* Daily Sessions */}
      <div className="sessions-section">
        <div className="section-header">
          <h2 className="section-title">Daily Sessions</h2>
        </div>

        {dailyData.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <h3>No sessions found</h3>
            <p>Start your first study session to see analytics here</p>
          </div>
        ) : (
          <div className="sessions-list">
            {dailyData.map((dayData) => (
              <div key={dayData.date} className="day-card">
                <div className="day-header" onClick={() => toggleExpanded(dayData.date)}>
                  <div className="day-info">
                    <div className="day-date">{formatDate(dayData.date)}</div>
                    <div className="day-time">{formatDuration(dayData.totalMinutes)}</div>
                  </div>
                  
                  <div className="day-stats">
                    <span className="completed-count">{dayData.completedSessions}</span>
                    <span className="total-count">/{dayData.totalSessions}</span>
                  </div>

                  <div className="progress-section">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ width: `${getProgressPercentage(dayData.totalMinutes)}%` }}
                      />
                    </div>
                    <span className="progress-text">{getProgressPercentage(dayData.totalMinutes)}%</span>
                  </div>

                  <div className="expand-arrow">
                    <span className={`arrow ${expandedDay === dayData.date ? 'expanded' : ''}`}>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M4.5 6L8 9.5L11.5 6" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                  </div>
                </div>

                {expandedDay === dayData.date && (
                  <div className="session-details">
                    {dayData.sessions.map((session) => (
                      <div key={session._id} className={`session-card ${session.status}`}>
                        <div className="session-info">
                          <div className="session-task">{session.task || "Untitled Session"}</div>
                          <div className="session-duration">{session.duration}min</div>
                        </div>
                        <select
                          value={session.status}
                          onChange={(e) => {
                            e.stopPropagation();
                            updateStatus(session._id, e.target.value);
                          }}
                          className="session-status-select"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <option value="pending">Pending</option>
                          <option value="running">Running</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}