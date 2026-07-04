import type { ReactNode } from 'react';

type BadgeVariant = 'success' | 'danger' | 'warning' | 'info' | 'default';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
}

function Badge({ variant = 'default', children }: BadgeProps) {
  return (
    <span className={`ui-badge ui-badge--${variant}`}>
      {children}
    </span>
  );
}

export default Badge;
