import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export function EmptyState({ icon: Icon, title, description, children }: {
  icon: LucideIcon;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="oc-empty-state">
      <span className="oc-empty-icon"><Icon size={23} aria-hidden="true" /></span>
      <p className="oc-empty-title">{title}</p>
      {description && <p className="oc-empty-description">{description}</p>}
      {children && <div className="oc-empty-actions">{children}</div>}
    </div>
  );
}
