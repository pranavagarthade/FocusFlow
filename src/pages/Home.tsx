import { useState, useEffect, useRef } from "react";
import axios from "axios";


// import SessionForm from "../components/SessionForm";
import Timer from "../components/Timer";
import CompletionScreen from "../components/CompletionScreen";
import "./Home.css";

const API_URL = "http://localhost:5000/api";

type Session = {
  _id: string;
  task: string;
  duration: number;
  status: "pending" | "running" | "completed";
  startTime: string;
  endTime?: string;
};

const quotes = [
  "Stay focused and never give up!",
  "Consistency is the key to success.",
  "Small progress is still progress.",
  "Discipline beats motivation every time.",
  "You just won the day — keep going!",
];

export default function Home() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSession, setCurrentSession] = useState<Session | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [showCongrats, setShowCongrats] = useState(false);
  const [duration, setDuration] = useState({ hours: 1, minutes: 30, seconds: 0 });
  const [task, setTask] = useState("");

  const timerRef = useRef<number | null>(null);

  // Fetch sessions
  useEffect(() => {
    axios.get(`${API_URL}/sessions`).then((res) => setSessions(res.data));
  }, []);

  // Timer logic
  useEffect(() => {
    if (!currentSession) return;

    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          handleSessionComplete(currentSession._id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentSession]);

  // Start session
  const startSession = async (task: string, durationInMinutes: number) => {
    const res = await axios.post(`${API_URL}/sessions`, { task, duration: durationInMinutes });
    setCurrentSession(res.data);
    setSessions((prev) => [res.data, ...prev]);
    setTimeLeft(durationInMinutes * 60);
  };

  // Complete session
  const handleSessionComplete = async (id: string) => {
    await axios.put(`${API_URL}/sessions/${id}/complete`);
    setSessions((prev) =>
      prev.map((s) => (s._id === id ? { ...s, status: "completed" } : s))
    );
    setCurrentSession(null);
    setShowCongrats(true);
  };

  const handlePresetSelect = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    setDuration({ hours, minutes: remainingMinutes, seconds: 0 });
  };

  const calculateTotalMinutes = () => {
    return duration.hours * 60 + duration.minutes + Math.floor(duration.seconds / 60);
  };

  const handleStartFocus = () => {
    const totalMinutes = calculateTotalMinutes();
    if (totalMinutes > 0 && task.trim()) {
      startSession(task, totalMinutes);
    }
  };

  const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];

  return (
    <div className="home-container">
      {!currentSession && !showCongrats && (
        <div className="session-setup">
          {/* Task Input Section */}
          <div className="task-section">
            <h2 className="task-title">What are you focusing on today?</h2>
            <div className="task-input-container">
              <input
                type="text"
                placeholder="Enter your task or goal..."
                value={task}
                onChange={(e) => setTask(e.target.value)}
                className="task-input"
              />
            </div>
          </div>

          {/* Duration Section */}
          <div className="duration-section">
            <h3 className="section-title">Set Focus Duration</h3>
            <div className="duration-container">
              <div className="time-input-group">
                <div className="time-input-field">
                  <label className="time-label">Hours</label>
                  <div className="time-input-wrapper">
                    <input 
                      type="number" 
                      min="0" 
                      max="23" 
                      value={duration.hours}
                      onChange={(e) => setDuration({ ...duration, hours: parseInt(e.target.value) || 0 })}
                      className="time-input"
                    />
                    <span className="time-unit">hr</span>
                  </div>
                </div>
                
                <div className="time-separator">:</div>
                
                <div className="time-input-field">
                  <label className="time-label">Minutes</label>
                  <div className="time-input-wrapper">
                    <input 
                      type="number" 
                      min="0" 
                      max="59" 
                      value={duration.minutes}
                      onChange={(e) => setDuration({ ...duration, minutes: parseInt(e.target.value) || 0 })}
                      className="time-input"
                    />
                    <span className="time-unit">min</span>
                  </div>
                </div>
                
                <div className="time-separator">:</div>
                
                <div className="time-input-field">
                  <label className="time-label">Seconds</label>
                  <div className="time-input-wrapper">
                    <input 
                      type="number" 
                      min="0" 
                      max="59" 
                      value={duration.seconds}
                      onChange={(e) => setDuration({ ...duration, seconds: parseInt(e.target.value) || 0 })}
                      className="time-input"
                    />
                    <span className="time-unit">sec</span>
                  </div>
                </div>
              </div>
              
              {/* Quick Duration Presets */}
              <div className="duration-presets">
                <span className="presets-label">Quick Select:</span>
                <div className="preset-buttons">
                  <button 
                    className="preset-btn" 
                    onClick={() => handlePresetSelect(25)}
                  >
                    25 min
                  </button>
                  <button 
                    className="preset-btn" 
                    onClick={() => handlePresetSelect(45)}
                  >
                    45 min
                  </button>
                  <button 
                    className="preset-btn" 
                    onClick={() => handlePresetSelect(60)}
                  >
                    1 hr
                  </button>
                  <button 
                    className="preset-btn" 
                    onClick={() => handlePresetSelect(120)}
                  >
                    2 hr
                  </button>
                </div>
              </div>
              
              {/* Start Focus Button */}
              <button 
                className="start-focus-btn"
                onClick={handleStartFocus}
                disabled={!task.trim() || calculateTotalMinutes() === 0}
              >
                <span className="btn-icon">🎯</span>
                Start Focus Session
              </button>
            </div>
          </div>
        </div>
      )}

      {currentSession && (
        <div className="timer-container">
          <Timer
            task={currentSession.task}
            timeLeft={timeLeft}
            onComplete={() => handleSessionComplete(currentSession._id)}
          />
        </div>
      )}

      {showCongrats && (
        <div className="completion-container">
          <CompletionScreen
            onBack={() => setShowCongrats(false)}
            quote={randomQuote}
          />
        </div>
      )}

      {/* Sessions History Sidebar */}
      {!currentSession && sessions.length > 0 && (
        <div className="sessions-sidebar">
          <div className="sidebar-header">
            <h3 className="sidebar-title">Recent Sessions</h3>
            <div className="sessions-count">
              {sessions.filter(s => s.status === "completed").length} completed
            </div>
          </div>
          
          <div className="sessions-list">
            {sessions.slice(0, 5).map((session) => (
              <div key={session._id} className="session-card">
                <div className="session-info">
                  <div className="session-task">{session.task || "Unnamed Task"}</div>
                  <div className="session-meta">
                    <span className="session-duration">{session.duration} min</span>
                    <span className={`session-status status-${session.status}`}>
                      {session.status}
                    </span>
                  </div>
                </div>
                <div className="session-time">
                  {new Date(session.startTime).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
          
          {sessions.length > 5 && (
            <div className="view-all">
              <button className="view-all-btn">View All Sessions</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}