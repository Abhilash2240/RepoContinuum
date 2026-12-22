import React, { useEffect, useState } from 'react';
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
import { api } from './services/api';

type ViewMode = 'showcase' | 'console';

export const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('showcase');
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [githubConnected, setGithubConnected] = useState(false);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  useEffect(() => {
    api.getGitHubStatus()
      .then((st) => setGithubConnected(Boolean(st.connected)))
      .catch(() => setGithubConnected(false));

    api.getDashboardSummary()
      .then(() => setApiOnline(true))
      .catch(() => setApiOnline(false));

    const interval = setInterval(() => {
      api.getDashboardSummary()
        .then(() => setApiOnline(true))
        .catch(() => setApiOnline(false));
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="rc-shell">
      <header className="rc-header">
        <button
          type="button"
          className="rc-brand"
          onClick={() => setViewMode('showcase')}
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
              Local Console
            </button>
          </div>

          <div className="rc-api-pill">
            <span
              className="rc-api-dot"
              style={{
                backgroundColor:
                  apiOnline === true
                    ? '#2de2a6'
                    : apiOnline === false
                    ? '#ff5c8a'
                    : '#f59e0b',
              }}
            />
            <span>
              {apiOnline === true
                ? 'Local API Online'
                : apiOnline === false
                ? 'Showcase Mode'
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
                  Local FastAPI server not detected on{' '}
                  <code className="font-mono">127.0.0.1:8000</code>. Start it with{' '}
                  <code className="font-mono">repocontinuum dashboard run</code> to stream live
                  repository, task-chain, and verification data.
                </span>
                <button
                  type="button"
                  className="rc-btn rc-btn-ghost"
                  style={{ padding: '0.4rem 0.85rem', fontSize: '0.78rem' }}
                  onClick={() => setViewMode('showcase')}
                >
                  Back to Command Deck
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
        RepoContinuum · Local-first, repository-aware software maintenance · Zero-regression DAG verification & human-gated PR publishing
      </footer>
    </div>
  );
};
