import { ArrowUpRight } from 'lucide-react';
import type { SourceResource } from '../data/library';

export function SourceCards({ resources, action }: { resources: SourceResource[]; action: string }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {resources.map((resource) => (
        <li key={resource.id} id={resource.id} className="cc-card flex scroll-mt-24 flex-col p-5">
          <p className="text-xs font-semibold text-[var(--oc-accent)]">{resource.source}</p>
          <h2 className="cc-heading mt-2 text-lg font-bold leading-snug">{resource.title}</h2>
          <p className="cc-muted mb-4 mt-2 text-sm leading-relaxed">{resource.description}</p>
          <a className="oc-secondary-button mt-auto self-start" href={resource.url}
            target="_blank" rel="noreferrer" aria-label={action + ': ' + resource.title}>
            {action} <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
