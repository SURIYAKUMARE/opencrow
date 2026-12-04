import React, { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { PortalProvider } from './context/PortalContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';
import { Modals } from './components/Modals';
import { HomePage } from './pages/HomePage';
import { AdminPage } from './pages/AdminPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import {
  ContentFeedPage,
  LiveTvPage,
  SearchPage,
  TechnologiesPage,
} from './pages/ContentHubPages';
import {
  EbooksPage,
  EventsPage,
  ForumsPage,
  InterviewQuestionsPage,
  JobsPage,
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
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  function toggleNavigation() {
    if (window.matchMedia('(min-width: 1024px)').matches) {
      setSidebarCollapsed((collapsed) => !collapsed);
    } else {
      setMobileSidebarOpen(true);
    }
  }

  return (
    <PortalProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="flex min-h-screen">
          <Sidebar
            mobileOpen={mobileSidebarOpen}
            collapsed={sidebarCollapsed}
            onCloseMobile={() => setMobileSidebarOpen(false)}
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <Header onToggleNavigation={toggleNavigation} sidebarCollapsed={sidebarCollapsed} />
            <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/admin" element={<AdminPage />} />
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
              <Route path="/technologies/:slug" element={<TechnologiesPage />} />
              <Route path="/forums" element={<ForumsPage />} />
              <Route path="/forums/:id" element={<ForumsPage />} />
              <Route path="/ebooks" element={<EbooksPage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/interview-questions" element={<InterviewQuestionsPage />} />
              <Route path="/jobs" element={<JobsPage />} />
              <Route path="/learn" element={<LearnPage />} />
              <Route path="/certification" element={<CertificationPage />} />
              <Route path="/challenges" element={<ChallengesPage />} />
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
              <Route path="*" element={<HomePage />} />
            </Routes>
            </main>
            <Footer />
            <Modals />
          </div>
        </div>
      </BrowserRouter>
    </PortalProvider>
  );
};

export default App;
