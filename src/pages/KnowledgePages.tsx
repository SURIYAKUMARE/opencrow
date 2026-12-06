import { Link } from 'react-router-dom';
import { PageHeading } from '../components/PageHeading';
import { CatalogSearch } from '../components/CatalogSearch';
import { SourceCards } from '../components/SourceCards';
import { useCatalog } from '../context/PortalContext';

const topics = [
  { title: 'AI, machine learning, and generative AI', text: 'AI includes techniques for tasks such as planning, recognizing patterns, and understanding language. Machine learning fits models to data. Generative AI uses models to produce outputs such as text, images, or audio.' },
  { title: 'How to evaluate an AI system', text: 'Choose measurements that reflect the intended task. Use separate test data, check performance across relevant groups and conditions, and review failure cases with people who understand the domain.' },
  { title: 'AI ethics in practice', text: 'Consider whose data the system uses, who could be harmed by an error, and who can review or appeal a decision. Document known limitations and define when a person needs to intervene.' },
];

export function KnowledgePage() {
  return (
    <div className="oc-workspace-page">
      <PageHeading title="AI knowledge & ethics" description="Find AI courses, official tutorials, responsible AI guidance, and Wikimedia references." />
      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        {topics.map((topic) => <article key={topic.title} className="cc-card p-5">
          <h2 className="cc-heading font-semibold">{topic.title}</h2>
          <p className="cc-muted mt-2 text-sm leading-relaxed">{topic.text}</p>
        </article>)}
      </div>
      <CatalogSearch section="reference" label="Search learning resources" action="Open resource" />
    </div>
  );
}

export function CommunitiesPage() {
  const resources = useCatalog('community');
  return (
    <div className="oc-workspace-page">
      <PageHeading title="AI communities" description="Find active communities for AI learning, engineering, and open-source projects.">
        <Link to="/forums" className="oc-dashboard-primary">OpenCrow discussions</Link>
      </PageHeading>
      <SourceCards resources={resources} action="Visit community" />
    </div>
  );
}
