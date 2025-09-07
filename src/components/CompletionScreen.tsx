import "./CompletionScreen.css";

type CompletionScreenProps = {
  onBack: () => void;
  quote: string;
};

export default function CompletionScreen({ onBack, quote }: CompletionScreenProps) {
  return (
    <div className="completion-screen">
      <h2>🎉 Session Completed!</h2>
      <p>{quote}</p>
      <button onClick={onBack}>Start New Session</button>
    </div>
  );
}
