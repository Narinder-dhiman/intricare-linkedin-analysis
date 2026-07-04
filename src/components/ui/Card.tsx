import type { ReactNode, CSSProperties } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

interface CardHeaderProps {
  title: string;
  action?: ReactNode;
}

function Card({ children, className = '', style }: CardProps) {
  return <div className={`ui-card ${className}`} style={style}>{children}</div>;
}

function CardHeader({ title, action }: CardHeaderProps) {
  return (
    <div className="ui-card__header">
      <h3 className="ui-card__title">{title}</h3>
      {action && <div className="ui-card__action">{action}</div>}
    </div>
  );
}

function CardBody({ children, className = '', style }: CardProps) {
  return <div className={`ui-card__body ${className}`} style={style}>{children}</div>;
}

export { Card, CardHeader, CardBody };
