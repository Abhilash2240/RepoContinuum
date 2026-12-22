import React from 'react';
import {
  LayoutDashboard,
  FolderGit2,
  GitFork,
  ShieldCheck,
  Bot,
  FileCheck2,
  Github,
  GitPullRequest,
  BarChart3,
} from 'lucide-react';

export type NavTab =
  | 'overview'
  | 'repositories'
  | 'task-chains'
  | 'obligations'
  | 'agent-runs'
  | 'verification'
  | 'github'
  | 'publication'
  | 'benchmarks';

interface NavigationProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  githubConnected: boolean;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onSelectTab,
  githubConnected,
}) => {
  const items: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={15} /> },
    { id: 'repositories', label: 'Repositories', icon: <FolderGit2 size={15} /> },
    { id: 'task-chains', label: 'Task Chains', icon: <GitFork size={15} /> },
    { id: 'obligations', label: 'Obligations', icon: <ShieldCheck size={15} /> },
    { id: 'agent-runs', label: 'Agent Runs', icon: <Bot size={15} /> },
    { id: 'verification', label: 'Verification', icon: <FileCheck2 size={15} /> },
    {
      id: 'github',
      label: 'GitHub',
      icon: (
        <span style={{ position: 'relative', display: 'inline-flex' }}>
          <Github size={15} />
          {githubConnected && (
            <span
              style={{
                position: 'absolute',
                top: -2,
                right: -3,
                width: 6,
                height: 6,
                borderRadius: '50%',
                backgroundColor: '#00C2A8',
                boxShadow: '0 0 0 2px #FFFFFF',
              }}
            />
          )}
        </span>
      ),
    },
    { id: 'publication', label: 'PR Gate', icon: <GitPullRequest size={15} /> },
    { id: 'benchmarks', label: 'Benchmarks', icon: <BarChart3 size={15} /> },
  ];

  return (
    <nav className="rc-subnav" aria-label="Console sections">
      {items.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`rc-subnav-btn ${isActive ? 'active' : ''}`}
            onClick={() => onSelectTab(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
