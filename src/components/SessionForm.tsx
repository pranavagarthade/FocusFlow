import { useState } from "react";
import "./SessionForm.css";

type SessionFormProps = {
  startSession: (task: string, duration: number) => void;
};

export default function SessionForm({ startSession }: SessionFormProps) {
  const [task, setTask] = useState("");
  const [duration, setDuration] = useState<number>(25);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!task || duration <= 0) return;
    startSession(task, duration);
    setTask("");
    setDuration(25);
  };

  return (
    <form className="session-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Enter your task..."
        value={task}
        onChange={(e) => setTask(e.target.value)}
        required
      />
      <input
        type="number"
        value={duration}
        min={1}
        onChange={(e) => setDuration(Number(e.target.value))}
        required
      />
      <button type="submit">Start Session</button>
    </form>
  );
}
