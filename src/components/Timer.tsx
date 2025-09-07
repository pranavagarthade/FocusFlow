import { useEffect } from "react";
import "./Timer.css";

type TimerProps = {
  task: string;
  timeLeft: number;
  onComplete: () => void;
};

export default function Timer({ task, timeLeft, onComplete }: TimerProps) {
  useEffect(() => {
    if (timeLeft <= 0) {
      onComplete();
    }
  }, [timeLeft, onComplete]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  return (
    <div className="timer">
      <h2>{task}</h2>
      <div className="time">{formatTime(timeLeft)}</div>
    </div>
  );
}
