import type { ReactNode } from 'react';

interface PageHeadingProps {
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}

export function PageHeading({ title, description, children }: PageHeadingProps) {
  return (
    <header className="oc-page-heading">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children && <div className="oc-page-actions">{children}</div>}
    </header>
  );
}
