import {
  AgentRun,
  BenchmarkRun,
  BenchmarkSummary,
  CodeSymbol,
  DAGGraph,
  DashboardSummary,
  EvidenceReport,
  GitHubIssue,
  GitHubPullRequest,
  GitHubRepo,
  Obligation,
  PublicationApproval,
  PublicationRun,
  PublishedPullRequest,
  RepositorySummary,
  TaskChainSummary,
  VerificationRun,
} from '../types/api';
import {
  MOCK_AGENT_RUNS,
  MOCK_APPROVALS,
  MOCK_BENCHMARK_MARKDOWN,
  MOCK_BENCHMARK_RUNS,
  MOCK_BENCHMARK_SUMMARY,
  MOCK_CHAINS,
  MOCK_DAG,
  MOCK_EVIDENCE,
  MOCK_GITHUB_ISSUES,
  MOCK_GITHUB_PRS,
  MOCK_GITHUB_REPOS,
  MOCK_OBLIGATIONS,
  MOCK_PUB_RUNS,
  MOCK_PUBLISHED_PRS,
  MOCK_REPO_INDEX,
  MOCK_REPOSITORIES,
  MOCK_SUMMARY,
  MOCK_SYMBOLS,
  MOCK_VERIFICATION_RUNS,
} from '../data/mockConsoleData';

const API_BASE = '/api/v1';

/**
 * Fetch JSON from the local FastAPI backend.
 * When deployed standalone on Vercel without a backend, SPA rewrites return
 * text/html (index.html) instead of JSON. Returning the provided fallback
 * prevents `Unexpected token '<', "<!doctype "... is not valid JSON`.
 */
async function fetchJsonWithFallback<T>(
  url: string,
  fallback: T,
  options?: RequestInit
): Promise<T> {
  try {
    const resp = await fetch(url, options);
    const contentType = resp.headers.get('content-type') || '';
    if (!resp.ok || !contentType.includes('application/json')) {
      return fallback;
    }
    return (await resp.json()) as T;
  } catch {
    return fallback;
  }
}

export async function probeLiveApi(): Promise<boolean> {
  try {
    const resp = await fetch(`${API_BASE}/dashboard/summary`);
    const contentType = resp.headers.get('content-type') || '';
    return resp.ok && contentType.includes('application/json');
  } catch {
    return false;
  }
}

export const api = {
  getDashboardSummary: () =>
    fetchJsonWithFallback<DashboardSummary>(`${API_BASE}/dashboard/summary`, MOCK_SUMMARY),

  getRepositories: () =>
    fetchJsonWithFallback<RepositorySummary[]>(`${API_BASE}/repositories`, MOCK_REPOSITORIES),

  getRepositoryIndex: (repoId: string, path?: string) => {
    const q = path ? `?path=${encodeURIComponent(path)}` : '';
    return fetchJsonWithFallback<any>(
      `${API_BASE}/repositories/${encodeURIComponent(repoId)}/index${q}`,
      { ...MOCK_REPO_INDEX, repository_id: repoId }
    );
  },

  searchSymbols: (repoId: string, query: string, kind?: string, path?: string) => {
    const params = new URLSearchParams({ query });
    if (kind) params.append('kind', kind);
    if (path) params.append('path', path);
    const filtered = MOCK_SYMBOLS.filter((s) =>
      `${s.name} ${s.qualified_name} ${s.file_path}`
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    );
    return fetchJsonWithFallback<CodeSymbol[]>(
      `${API_BASE}/repositories/${encodeURIComponent(repoId)}/symbols?${params.toString()}`,
      filtered.length > 0 ? filtered : MOCK_SYMBOLS
    );
  },

  getTaskChains: () =>
    fetchJsonWithFallback<TaskChainSummary[]>(`${API_BASE}/chains`, MOCK_CHAINS),

  getTaskChainDetails: (chainId: string) =>
    fetchJsonWithFallback<any>(`${API_BASE}/chains/${encodeURIComponent(chainId)}`, {
      chain: MOCK_CHAINS.find((c) => c.id === chainId) ?? MOCK_CHAINS[0],
      tasks: MOCK_DAG.nodes,
    }),

  getTaskChainGraph: (chainId: string) =>
    fetchJsonWithFallback<DAGGraph>(`${API_BASE}/chains/${encodeURIComponent(chainId)}/graph`, {
      ...MOCK_DAG,
      chain_id: chainId,
    }),

  getTaskChainObligations: (chainId: string) =>
    fetchJsonWithFallback<Obligation[]>(
      `${API_BASE}/chains/${encodeURIComponent(chainId)}/obligations`,
      MOCK_OBLIGATIONS
    ),

  importGitHubIssue: (chainId: string, owner: string, repo: string, issueNumber: number, criterion?: string) =>
    fetchJsonWithFallback<any>(
      `${API_BASE}/chains/${encodeURIComponent(chainId)}/tasks/import-github-issue`,
      { status: 'simulated', chain_id: chainId, issue_number: issueNumber, owner, repo, criterion },
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          owner,
          repo,
          issue_number: issueNumber,
          acceptance_criterion: criterion,
        }),
      }
    ),

  getAgentRuns: (taskId?: string) => {
    const q = taskId ? `?task_id=${encodeURIComponent(taskId)}` : '';
    return fetchJsonWithFallback<AgentRun[]>(`${API_BASE}/agent-runs${q}`, MOCK_AGENT_RUNS);
  },

  getAgentRun: (runId: string) =>
    fetchJsonWithFallback<AgentRun>(
      `${API_BASE}/agent-runs/${encodeURIComponent(runId)}`,
      MOCK_AGENT_RUNS[0]
    ),

  getVerificationRuns: () =>
    fetchJsonWithFallback<VerificationRun[]>(`${API_BASE}/verification-runs`, MOCK_VERIFICATION_RUNS),

  getVerificationRun: (runId: string) =>
    fetchJsonWithFallback<VerificationRun>(
      `${API_BASE}/verification-runs/${encodeURIComponent(runId)}`,
      MOCK_VERIFICATION_RUNS[0]
    ),

  getVerificationEvidence: (runId: string) =>
    fetchJsonWithFallback<EvidenceReport>(
      `${API_BASE}/verification-runs/${encodeURIComponent(runId)}/evidence`,
      MOCK_EVIDENCE
    ),

  getGitHubStatus: () =>
    fetchJsonWithFallback<any>(`${API_BASE}/github/status`, MOCK_SUMMARY.github),

  getGitHubRepositories: () =>
    fetchJsonWithFallback<GitHubRepo[]>(`${API_BASE}/github/repositories`, MOCK_GITHUB_REPOS),

  getGitHubIssues: (owner: string, repo: string, state: string = 'open') =>
    fetchJsonWithFallback<GitHubIssue[]>(
      `${API_BASE}/github/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/issues?state=${state}`,
      MOCK_GITHUB_ISSUES
    ),

  getGitHubIssue: (owner: string, repo: string, number: number) =>
    fetchJsonWithFallback<GitHubIssue>(
      `${API_BASE}/github/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/issues/${number}`,
      MOCK_GITHUB_ISSUES[0]
    ),

  getGitHubPullRequests: (owner: string, repo: string, state: string = 'open') =>
    fetchJsonWithFallback<GitHubPullRequest[]>(
      `${API_BASE}/github/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/pulls?state=${state}`,
      MOCK_GITHUB_PRS
    ),

  getApprovals: (taskId?: string) => {
    const q = taskId ? `?task_id=${encodeURIComponent(taskId)}` : '';
    return fetchJsonWithFallback<PublicationApproval[]>(
      `${API_BASE}/publications/approvals${q}`,
      MOCK_APPROVALS
    );
  },

  getApproval: (approvalId: string) =>
    fetchJsonWithFallback<PublicationApproval>(
      `${API_BASE}/publications/approvals/${encodeURIComponent(approvalId)}`,
      MOCK_APPROVALS[0]
    ),

  requestApproval: (payload: {
    task_id: string;
    chain_id: string;
    patch_id: string;
    verification_run_id: string;
    repo_owner: string;
    repo_name: string;
    target_base_branch?: string;
  }) =>
    fetchJsonWithFallback<PublicationApproval>(
      `${API_BASE}/publications/approvals/request`,
      MOCK_APPROVALS[0],
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    ),

  approvePublication: (approvalId: string, approverIdentity: string, validityHours: number = 24) =>
    fetchJsonWithFallback<PublicationApproval>(
      `${API_BASE}/publications/approvals/${encodeURIComponent(approvalId)}/approve`,
      { ...MOCK_APPROVALS[0], status: 'APPROVED', approver_identity: approverIdentity },
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approver_identity: approverIdentity, validity_hours: validityHours }),
      }
    ),

  revokeApproval: (approvalId: string, revokerIdentity: string, reason: string) =>
    fetchJsonWithFallback<PublicationApproval>(
      `${API_BASE}/publications/approvals/${encodeURIComponent(approvalId)}/revoke`,
      { ...MOCK_APPROVALS[0], status: 'INVALIDATED', invalidation_reason: reason },
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ revoker_identity: revokerIdentity, reason }),
      }
    ),

  publishApprovedPatch: (approvalId: string, requireRealSandbox: boolean = false) =>
    fetchJsonWithFallback<PublishedPullRequest>(
      `${API_BASE}/publications/approvals/${encodeURIComponent(approvalId)}/publish`,
      {
        id: 'pr-demo-18',
        run_id: 'prun-demo',
        approval_id: approvalId,
        repository_owner: 'Abhilash2240',
        repository_name: 'RepoContinuum',
        pr_number: 18,
        html_url: 'https://github.com/Abhilash2240/RepoContinuum',
        title: 'fix(billing): enforce ROUND_HALF_EVEN with Decimal invariant',
        body: MOCK_EVIDENCE.summary_markdown,
        head_branch: 'rc/t2-calc-rounding',
        base_branch: 'main',
        head_sha: '986353a2f7',
        base_sha: 'a94f21c8e2',
        created_at: new Date().toISOString(),
      },
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ require_real_sandbox: requireRealSandbox }),
      }
    ),

  getPublicationRuns: (approvalId?: string) => {
    const q = approvalId ? `?approval_id=${encodeURIComponent(approvalId)}` : '';
    return fetchJsonWithFallback<PublicationRun[]>(`${API_BASE}/publications/runs${q}`, MOCK_PUB_RUNS);
  },

  getPublishedPullRequests: () =>
    fetchJsonWithFallback<PublishedPullRequest[]>(
      `${API_BASE}/publications/pull-requests`,
      MOCK_PUBLISHED_PRS
    ),

  getBenchmarkSummary: () =>
    fetchJsonWithFallback<BenchmarkSummary>(`${API_BASE}/benchmarks/summary`, MOCK_BENCHMARK_SUMMARY),

  getBenchmarkReport: () =>
    fetchJsonWithFallback<{ markdown: string }>(`${API_BASE}/benchmarks/report`, {
      markdown: MOCK_BENCHMARK_MARKDOWN,
    }),

  getBenchmarkRuns: () =>
    fetchJsonWithFallback<BenchmarkRun[]>(`${API_BASE}/benchmarks/runs`, MOCK_BENCHMARK_RUNS),

  triggerBenchmark: (baseline: string = 'all', seed: number = 42) =>
    fetchJsonWithFallback<BenchmarkSummary>(
      `${API_BASE}/benchmarks/run`,
      MOCK_BENCHMARK_SUMMARY,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ baseline, seed }),
      }
    ),
};
