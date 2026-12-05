import type { RepositoryEvaluation } from '../types/hackathon';

const stageText = {
  pending: 'Awaiting organizer evaluation.',
  unconfigured: 'This stage is not configured.',
  failed: 'This stage could not finish.',
  complete: 'Complete.',
};

export function RepositoryReport({ evaluation, repository }: { evaluation: RepositoryEvaluation; repository?: string }) {
  const report = evaluation.staticReport;
  const execution = evaluation.execution;
  return (
    <section className="space-y-2 rounded-xl border border-[var(--borderColor)] bg-[var(--elevatedBg)] p-4 text-sm" aria-label="Repository evaluation">
      <h3 className="cc-heading font-semibold">Repository evaluation</h3>
      {evaluation.status === 'pending' && <p>Repository check pending.</p>}
      {evaluation.reason && <p>{evaluation.reason}</p>}
      {repository && evaluation.commit && <p>
        Reviewed commit <a className="oc-text-link font-mono" href={repository + '/commit/' + evaluation.commit} target="_blank" rel="noreferrer">{evaluation.commit.slice(0, 10)}</a>
      </p>}
      {report && <ul className="grid gap-1 cc-muted">
        <li>README {report.readme ? 'found' : 'missing'} · Dockerfile {report.docker ? 'found' : 'not found'} · Test files {report.tests ? 'found' : 'not found'}</li>
        <li>Manifests · {report.manifests.join(', ') || 'None recognized at the repository root'}</li>
        {!!report.dependencies?.length && <li>Detected dependencies · {report.dependencies.join(', ')}</li>}
        <li>{report.sourceFiles} source files{report.truncated ? ' in the partial tree' : ''} · {report.fork ? 'GitHub fork' : 'Not listed as a fork'}</li>
        <li>{report.commitsSampled === null ? 'Commit sample unavailable' : report.commitsSampled + ' recent commits across ' + report.commitDays + ' days'}</li>
        <li>{report.filesScanned} files checked for secret patterns · {report.suspectedSecretFiles} flagged for review</li>
      </ul>}
      {evaluation.overlap && <p>
        Exact-file comparison covered {evaluation.overlap.comparedTeams} other {evaluation.overlap.comparedTeams === 1 ? 'team' : 'teams'}.
        {evaluation.overlap.shared > 0 && <> Highest match · {evaluation.overlap.shared} shared source files ({evaluation.overlap.percent}% of the smaller sample).</>}
        {' '}Review matches in context, including shared starters.
      </p>}
      {execution && <p><strong>Build and testing</strong> · {execution.status === 'complete'
        ? 'Build ' + execution.build + ' · Tests ' + execution.tests + ' · Integration ' + execution.integration
        : execution.status === 'pending' ? 'Awaiting runner results.' : stageText[execution.status]}</p>}
      {evaluation.ai && <p><strong>AI review</strong> · {evaluation.ai.note || stageText[evaluation.ai.status]}</p>}
    </section>
  );
}
