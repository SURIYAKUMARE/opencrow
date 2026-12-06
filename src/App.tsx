import React, { useEffect, useState } from 'react';
import { BrowserRouter, NavLink, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { BookOpen, ClipboardList, Code2, LayoutDashboard } from 'lucide-react';
import { dashboardPath, isAdministrator, PortalProvider, usePortal } from './context/PortalContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';
import { Modals } from './components/Modals';
import { SearchDialog } from './components/SearchDialog';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { LandingPage } from './pages/LandingPage';
import { AdminPage } from './pages/AdminPage';
import { HackathonsPage } from './pages/HackathonsPage';
import { CertificatePage } from './pages/CertificatePage';
import { MyCertificatesPage } from './pages/MyCertificatesPage';
import { PracticeActivityPage, PracticeEditor, ResumeBuilderPage, StudyNotesPage } from './pages/PracticePages';
import { CompanyPreparationPage, CompanyQuestionPage, CompanyTrackPage } from './pages/CompanyPreparationPages';
import { EventsPage } from './pages/EventsPage';
import { CommunitiesPage, KnowledgePage } from './pages/KnowledgePages';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { TechnologiesPage } from './pages/TechnologyPages';
import { TechnologyRoadmapsPage } from './pages/TechnologyRoadmapsPage';
import {
  ContentFeedPage,
  LiveTvPage,
  SearchPage,
  SavedResourcesPage,
} from './pages/ContentHubPages';
import {
  EbooksPage,
  ForumsPage,
  InterviewQuestionsPage,
  JobsPage,
  RepositoriesPage,
} from './pages/CommunityHubPages';
import {
  CertificationPage,
  ChallengesPage,
  ChaptersPage,
  IdeasPage,
  LearnPage,
  MembersPage,
  MvpPage,
  SpeakersPage,
  StoriesPage,
} from './pages/EcosystemPages';
import {
  AboutPage,
  AdvertisePage,
  BrandGuidelinesPage,
  ConsultantsPage,
  ContactPage,
  FaqsPage,
  PrivacyPage,
  ReportBugPage,
  SitemapPage,
  TermsPage,
} from './pages/CorporatePages';

const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();
  const { loadingWorkspace } = usePortal();
  useEffect(() => {
    if (loadingWorkspace) return;
    const destination = hash && document.getElementById(hash.slice(1));
    if (destination) destination.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash, loadingWorkspace]);
  return null;
};

function WorkspaceLayout({ onOpenSearch }: { onOpenSearch: () => void }) {
  const { user, loadingWorkspace } = usePortal();
  const { pathname } = useLocation();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [dashboardMenuOpen, setDashboardMenuOpen] = useState(false);
  const memberDashboard = user?.role === 'user' && pathname === '/dashboard';

  if (loadingWorkspace) {
    return (
      <main id="main-content" tabIndex={-1} className="oc-workspace-page oc-workspace-loading cc-muted" role="status">
        <img src="/opencrow-icon.png" width={48} height={48} alt="" />
        Loading workspace…
      </main>
    );
  }
  if (!user) return <Navigate to="/" replace />;

  function toggleNavigation() {
    if (window.matchMedia('(min-width: 1024px)').matches) {
      if (memberDashboard) setDashboardMenuOpen((open) => !open);
      else setSidebarCollapsed((collapsed) => !collapsed);
    } else {
      setMobileSidebarOpen(true);
    }
  }

  return (
    <div className={'oc-workspace-shell flex min-h-screen' + (memberDashboard ? ' oc-member-shell' : '')
      + (memberDashboard && !dashboardMenuOpen ? ' oc-member-menu-closed' : '')}>
      <Sidebar
        mobileOpen={mobileSidebarOpen}
        collapsed={!memberDashboard && sidebarCollapsed}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header onToggleNavigation={toggleNavigation} sidebarCollapsed={memberDashboard ? !dashboardMenuOpen : sidebarCollapsed}
          onOpenSearch={onOpenSearch} memberDashboard={memberDashboard} />
        <main id="main-content" tabIndex={-1} className="flex-1"><Outlet /></main>
        <Footer />
      </div>
      <nav className="oc-mobile-shortcuts" aria-label="Quick navigation">
        <NavLink to={dashboardPath(user.role)} end><LayoutDashboard size={20} aria-hidden="true" />Dashboard</NavLink>
        <NavLink to="/challenges"><ClipboardList size={20} aria-hidden="true" />MCQ</NavLink>
        <NavLink to="/practice/coding"><Code2 size={20} aria-hidden="true" />Coding</NavLink>
        <NavLink to="/notes"><BookOpen size={20} aria-hidden="true" />Notes</NavLink>
      </nav>
    </div>
  );
}

function DashboardRoute({ role }: { role: 'admin' | 'user' }) {
  const { user } = usePortal();

  const allowed = role === 'admin' ? isAdministrator(user?.role) : user?.role === 'user';
  if (!allowed) return <Navigate to={dashboardPath(user?.role)} replace />;
  return role === 'admin' ? <AdminPage /> : <DashboardPage />;
}

function PortalRoutes() {
  const { user } = usePortal();
  const [searchOpen, setSearchOpen] = useState(false);

  function openSearch() { if (user) setSearchOpen(true); }

  useEffect(() => {
    if (!user) {
      setSearchOpen(false);
      return;
    }
    function handleShortcut(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
      if (document.querySelector('dialog[open], [aria-modal="true"]')) return;
      event.preventDefault();
      setSearchOpen(true);
    }
    document.addEventListener('keydown', handleShortcut);
    return () => document.removeEventListener('keydown', handleShortcut);
  }, [user]);

  return (
    <>
      <a className="oc-skip-link" href="#main-content">Skip to content</a>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/verify/:code" element={<CertificatePage />} />
        <Route element={<WorkspaceLayout onOpenSearch={openSearch} />}>
          <Route path="/dashboard" element={<DashboardRoute role="user" />} />
          <Route path="/admin" element={<DashboardRoute role="admin" />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/article/:slug" element={<ArticleDetailPage />} />
          <Route
            path="/articles"
            element={
              <ContentFeedPage
                kind="article"
                title="AI Projects & Technical Blueprints"
                subtitle="End-to-end AI project walkthroughs, multi-agent MCP architectures, RAG pipelines, and reproducible code."
              />
            }
          />
          <Route
            path="/blogs"
            element={
              <ContentFeedPage
                kind="blog"
                title="AI Engineering Blogs & Field Notes"
                subtitle="Candid insights from shipping production AI agents, prompt evals, voice AI, and local LLMs."
              />
            }
          />
          <Route
            path="/news"
            element={
              <ContentFeedPage
                kind="news"
                title="Breaking AI News, Summits & Releases"
                subtitle="Latest announcements across AI workshops, open-weight reasoning models, vLLM, and evaluation suites."
              />
            }
          />
          <Route
            path="/videos"
            element={
              <ContentFeedPage
                kind="video"
                title="OpenCrow TV AI Workshops & Video Library"
                subtitle="On-demand hands-on AI workshops, live agent coding sessions, and AI summit keynotes."
              />
            }
          />
          <Route path="/live" element={<LiveTvPage />} />
          <Route path="/technologies" element={<TechnologiesPage />} />
          <Route path="/technologies/roadmaps" element={<TechnologyRoadmapsPage />} />
          <Route path="/technologies/:slug" element={<TechnologiesPage />} />
          <Route path="/forums" element={<ForumsPage />} />
          <Route path="/forums/:id" element={<ForumsPage />} />
          <Route path="/ebooks" element={<EbooksPage />} />
          <Route path="/repositories" element={<RepositoriesPage />} />
          <Route path="/ai-knowledge" element={<KnowledgePage />} />
          <Route path="/communities" element={<CommunitiesPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/hackathons" element={<HackathonsPage />} />
          <Route path="/hackathons/:id" element={<HackathonsPage />} />
          <Route path="/interview-questions" element={<CompanyPreparationPage />} />
          <Route path="/interview-questions/ai" element={<InterviewQuestionsPage />} />
          <Route path="/interview-questions/:company" element={<CompanyTrackPage />} />
          <Route path="/interview-questions/:company/question/:questionId" element={<CompanyQuestionPage />} />
          <Route path="/interview-questions/:company/lesson-1" element={<CompanyTrackPage lesson />} />
          <Route path="/interview-questions/:company/lesson-1/question/:questionId" element={<CompanyQuestionPage lesson />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/certification" element={<CertificationPage />} />
          <Route path="/my-certificates" element={<MyCertificatesPage />} />
          <Route path="/challenges" element={<ChallengesPage />} />
          <Route path="/practice/coding" element={<PracticeEditor key="code" mode="code" />} />
          <Route path="/practice/sql" element={<PracticeEditor key="sql" mode="sql" />} />
          <Route path="/practice/activity" element={<PracticeActivityPage />} />
          <Route path="/notes" element={<StudyNotesPage />} />
          <Route path="/resume" element={<ResumeBuilderPage />} />
          <Route path="/stories" element={<StoriesPage />} />
          <Route path="/chapters" element={<ChaptersPage />} />
          <Route path="/mvp" element={<MvpPage />} />
          <Route path="/members" element={<MembersPage />} />
          <Route path="/speakers" element={<SpeakersPage />} />
          <Route path="/ideas" element={<IdeasPage />} />
          <Route path="/consultants" element={<ConsultantsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/brand-guidelines" element={<BrandGuidelinesPage />} />
          <Route path="/advertise" element={<AdvertisePage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/report-bug" element={<ReportBugPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/faqs" element={<FaqsPage />} />
          <Route path="/sitemap" element={<SitemapPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/saved" element={<SavedResourcesPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {user && searchOpen && <SearchDialog onClose={() => setSearchOpen(false)} />}
      <Modals />
    </>
  );
}

export const App: React.FC = () => (
  <PortalProvider>
    <BrowserRouter><PortalRoutes /></BrowserRouter>
  </PortalProvider>
);

export default App;
