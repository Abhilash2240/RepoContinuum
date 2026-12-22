import React, { useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { NavTab, Navigation } from './components/Navigation';
import { ShowcaseLanding } from './components/ShowcaseLanding';
import { OverviewPage } from './pages/OverviewPage';
import { RepositoriesPage } from './pages/RepositoriesPage';
import { TaskChainsPage } from './pages/TaskChainsPage';
import { ObligationsPage } from './pages/ObligationsPage';
import { AgentRunsPage } from './pages/AgentRunsPage';
import { VerificationViewerPage } from './pages/VerificationViewerPage';
import { GitHubExplorerPage } from './pages/GitHubExplorerPage';
import { PublicationReviewPage } from './pages/PublicationReviewPage';
import { BenchmarkDashboardPage } from './pages/BenchmarkDashboardPage';
import { api, probeLiveApi } from './services/api';

gsap.registerPlugin(ScrollTrigger);

type ViewMode = 'showcase' | 'console';

export const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('showcase');
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [githubConnected, setGithubConnected] = useState(true);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const check = async () => {
      const online = await probeLiveApi();
      setApiOnline(online);
      try {
        const st = await api.getGitHubStatus();
        setGithubConnected(Boolean(st.connected));
      } catch {
        setGithubConnected(false);
      }
    };

    check();
    const interval = setInterval(check, 20000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="rc-shell">
      <header className="rc-header">
        <button
          type="button"
          className="rc-brand"
          onClick={() => {
            setViewMode('showcase');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <span className="rc-brand-mark">RC</span>
          <span>
            <div className="rc-brand-name">RepoContinuum</div>
            <div className="rc-brand-sub">Autonomous Maintenance Intelligence · M1–M6</div>
          </span>
        </button>

        <div className="rc-header-right">
          <div className="rc-mode-switch" role="tablist" aria-label="Interface mode">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'showcase'}
              className={viewMode === 'showcase' ? 'active' : ''}
              onClick={() => setViewMode('showcase')}
            >
              Command Deck
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'console'}
              className={viewMode === 'console' ? 'active' : ''}
              onClick={() => setViewMode('console')}
            >
              Console
            </button>
          </div>

          <div className="rc-api-pill">
            <span
              className="rc-api-dot"
              style={{
                backgroundColor:
                  apiOnline === true
                    ? '#f4f4f6'
                    : apiOnline === false
                    ? '#ff6b2b'
                    : 'rgba(244, 244, 246, 0.45)',
              }}
            />
            <span>
              {apiOnline === true
                ? 'Live API'
                : apiOnline === false
                ? 'Interactive Preview'
                : 'Connecting'}
            </span>
          </div>
        </div>
      </header>

      {viewMode === 'console' && (
        <div className="rc-console-nav">
          <Navigation
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            githubConnected={githubConnected}
          />
        </div>
      )}

      <main className="rc-main">
        {viewMode === 'showcase' ? (
          <ShowcaseLanding
            onOpenConsole={() => setViewMode('console')}
            apiOnline={apiOnline}
          />
        ) : (
          <div className="rc-console-body">
            {apiOnline === false && (
              <div className="rc-console-banner">
                <span>
                  Showing verified <strong>RepoContinuum preview data</strong>. Run{' '}
                  <code className="font-mono">repocontinuum dashboard run</code> locally to
                  stream your own repository state.
                </span>
                <button
                  type="button"
                  className="rc-btn rc-btn-ghost"
                  style={{ padding: '0.42rem 0.9rem', fontSize: '0.78rem' }}
                  onClick={() => setViewMode('showcase')}
                >
                  Back to 3D Deck
                </button>
              </div>
            )}
            {activeTab === 'overview' && <OverviewPage onNavigate={setActiveTab} />}
            {activeTab === 'repositories' && <RepositoriesPage />}
            {activeTab === 'task-chains' && <TaskChainsPage />}
            {activeTab === 'obligations' && <ObligationsPage />}
            {activeTab === 'agent-runs' && <AgentRunsPage />}
            {activeTab === 'verification' && <VerificationViewerPage />}
            {activeTab === 'github' && <GitHubExplorerPage />}
            {activeTab === 'publication' && <PublicationReviewPage />}
            {activeTab === 'benchmarks' && <BenchmarkDashboardPage />}
          </div>
        )}
      </main>

      <footer className="rc-footer">
        RepoContinuum · Local-first software maintenance intelligence · Zero-regression DAG verification & human-gated PR publishing
      </footer>
    </div>
  );
};
