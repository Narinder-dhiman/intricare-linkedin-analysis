import './EmptyState.css';

interface EmptyStateProps {
  title: string;
  description: string;
  buttonText?: string;
  onButtonClick?: () => void;
}

function EmptyState({ title, description, buttonText, onButtonClick }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-state-card">
        {/* Illustration - person with question marks (Figma design) */}
        <div className="empty-illustration">
          <img src="/empty.png" alt="Empty" />
        </div>

        <h2 className="empty-title">{title}</h2>
        <p className="empty-desc">{description}</p>

        {buttonText && (
          <button className="btn btn-primary" onClick={onButtonClick}>
            {buttonText}
          </button>
        )}
      </div>
    </div>
  );
}

export default EmptyState;
