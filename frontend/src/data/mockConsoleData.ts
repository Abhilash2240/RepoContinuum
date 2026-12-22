import type {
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

const NOW = '2026-12-22T04:30:00Z';

export const MOCK_SUMMARY: DashboardSummary = {
  total_chains: 10,
  total_tasks: 22,
  task_status_counts: {
    COMPLETED: 20,
    IN_PROGRESS: 1,
    READY: 1,
  },
  total_obligations: 36,
  active_obligations: 32,
  superseded_obligations: 3,
  withdrawn_obligations: 1,
  recent_agent_runs_count: 14,
  recent_verification_runs_count: 22,
  regressions_detected_recent: 0,
  registered_repositories: ['billing-engine', 'auth-service', 'fs-security-core'],
  github: {
    configured: true,
    mode: 'showcase-read-only',
    connected: true,
    authenticated: true,
    permissions: { contents: 'read', issues: 'read', pull_requests: 'read' },
  },
};

export const MOCK_REPOSITORIES: RepositorySummary[] = [
  { repository_id: 'billing-engine', chain_count: 4, status: 'INDEXED' },
  { repository_id: 'auth-service', chain_count: 3, status: 'INDEXED' },
  { repository_id: 'fs-security-core', chain_count: 3, status: 'INDEXED' },
];

export const MOCK_REPO_INDEX = {
  repository_id: 'billing-engine',
  commit_sha: 'a94f21c8e2b4d90a',
  total_files: 48,
  total_symbols: 312,
  files: [
    { path: 'billing/calc.py', language: 'python', lines: 184, symbols_count: 12 },
    { path: 'billing/rounding.py', language: 'python', lines: 96, symbols_count: 6 },
    { path: 'billing/ledger.py', language: 'python', lines: 242, symbols_count: 18 },
    { path: 'tests/test_calc.py', language: 'python', lines: 148, symbols_count: 9 },
  ],
};

export const MOCK_SYMBOLS: CodeSymbol[] = [
  {
    name: 'round_invoice_total',
    qualified_name: 'billing.rounding.round_invoice_total',
    kind: 'function',
    file_path: 'billing/rounding.py',
    start_line: 12,
    end_line: 24,
    docstring: 'Round currency total with ROUND_HALF_EVEN while preserving Decimal invariant.',
  },
  {
    name: 'serialize_total',
    qualified_name: 'billing.rounding.serialize_total',
    kind: 'function',
    file_path: 'billing/rounding.py',
    start_line: 26,
    end_line: 34,
    docstring: 'Emit exact string representation without binary float conversion.',
  },
  {
    name: 'compute_ledger_balance',
    qualified_name: 'billing.calc.compute_ledger_balance',
    kind: 'function',
    file_path: 'billing/calc.py',
    start_line: 42,
    end_line: 78,
    docstring: 'Aggregate line-item credits and debits using strict Decimal arithmetic.',
  },
];

export const MOCK_CHAINS: TaskChainSummary[] = [
  {
    id: 'chn-calc-001',
    repository_id: 'billing-engine',
    title: 'Numerical Precision & Rounding Refactor',
    description: 'Migrate invoice totals to Decimal and enforce ROUND_HALF_EVEN across ledger pipelines.',
    status: 'COMPLETED',
    task_count: 3,
    created_at: '2026-12-20T09:15:00Z',
    updated_at: NOW,
  },
  {
    id: 'chn-auth-002',
    repository_id: 'auth-service',
    title: 'JWT Refresh Token Hardening',
    description: 'Reject expired refresh tokens with 401 and rotate session identifiers on renewal.',
    status: 'IN_PROGRESS',
    task_count: 2,
    created_at: '2026-12-21T14:20:00Z',
    updated_at: NOW,
  },
];

export const MOCK_DAG: DAGGraph = {
  chain_id: 'chn-calc-001',
  is_valid: true,
  topological_order: ['t1-calc-decimal', 't2-calc-rounding', 't3-calc-audit'],
  nodes: [
    {
      id: 't1-calc-decimal',
      title: 'Migrate currency math to Decimal',
      description: 'Replace binary floats with Decimal across billing/calc.py',
      status: 'COMPLETED',
      order_index: 1,
      acceptance_criteria: ['No float() casts in billing/calc.py'],
      is_blocked: false,
      unmet_predecessors: [],
    },
    {
      id: 't2-calc-rounding',
      title: 'Apply ROUND_HALF_EVEN policy',
      description: 'Standardize invoice rounding while keeping OBL-01 intact',
      status: 'COMPLETED',
      order_index: 2,
      acceptance_criteria: ['ROUND_HALF_EVEN enforced', 'OBL-01 retained'],
      is_blocked: false,
      unmet_predecessors: [],
    },
    {
      id: 't3-calc-audit',
      title: 'Lock SHA-256 PR publication gate',
      description: 'Attach verification evidence markdown to pull request draft',
      status: 'READY',
      order_index: 3,
      acceptance_criteria: ['0 regressions', 'Human approval recorded'],
      is_blocked: false,
      unmet_predecessors: [],
    },
  ],
  edges: [
    { id: 'e1', from: 't1-calc-decimal', to: 't2-calc-rounding', source: 'explicit' },
    { id: 'e2', from: 't2-calc-rounding', to: 't3-calc-audit', source: 'explicit' },
  ],
  blocked_tasks: {},
};

export const MOCK_OBLIGATIONS: Obligation[] = [
  {
    id: 'OBL-01',
    chain_id: 'chn-calc-001',
    source_task_id: 't1-calc-decimal',
    description: 'Never introduce binary float arithmetic in ledger sums.',
    status: 'ACTIVE',
    verifier_ref: 'tests/test_calc.py::test_decimal_only',
    created_at: '2026-12-20T09:20:00Z',
    updated_at: NOW,
  },
  {
    id: 'OBL-02',
    chain_id: 'chn-calc-001',
    source_task_id: 't1-calc-decimal',
    description: 'Preserve exact string serialization for invoice totals.',
    status: 'ACTIVE',
    verifier_ref: 'tests/test_calc.py::test_serialize_exact',
    created_at: '2026-12-20T09:22:00Z',
    updated_at: NOW,
  },
  {
    id: 'OBL-03',
    chain_id: 'chn-calc-001',
    source_task_id: 't2-calc-rounding',
    description: 'Use ROUND_HALF_EVEN across all invoice line quantizations.',
    status: 'ACTIVE',
    verifier_ref: 'tests/test_rounding.py::test_half_even',
    created_at: '2026-12-20T10:15:00Z',
    updated_at: NOW,
  },
];

export const MOCK_AGENT_RUNS: AgentRun[] = [
  {
    id: 'arun-8f9c2d41',
    chain_id: 'chn-calc-001',
    task_id: 't2-calc-rounding',
    provider: 'gemini',
    model: 'gemini-2.5-flash',
    status: 'COMPLETED',
    prompt_tokens: 4820,
    completion_tokens: 1140,
    total_tokens: 5960,
    latency_ms: 18280,
    attempt_number: 1,
    max_repair_attempts: 3,
    proposed_patch_id: 'pat-9a4b2c1d',
    proposed_patch_hash: '8f9c2d41e7b0c82a19d4f7b02e61c4a1d',
    verification_run_id: 'vrun-4410ab9e',
    plan_approved_by: 'Abhilash',
    plan_approved_at: NOW,
    created_at: NOW,
    completed_at: NOW,
  },
];

export const MOCK_VERIFICATION_RUNS: VerificationRun[] = [
  {
    id: 'vrun-4410ab9e',
    patch_id: 'pat-9a4b2c1d',
    task_id: 't2-calc-rounding',
    sandbox_type: 'docker',
    image_tag: 'repocontinuum-sandbox:py3.13',
    status: 'PASSED',
    has_regressions: false,
    started_at: NOW,
    completed_at: NOW,
    checks: [
      { name: 'py_compile', status: 'PASSED', exit_code: 0, duration_ms: 210, stdout: 'OK' },
      { name: 'pytest (selected)', status: 'PASSED', exit_code: 0, duration_ms: 1480, stdout: '4 passed in 1.48s' },
      { name: 'ruff check', status: 'PASSED', exit_code: 0, duration_ms: 340, stdout: 'All checks passed!' },
    ],
  },
];

export const MOCK_EVIDENCE: EvidenceReport = {
  report_id: 'ev-4410ab9e',
  task_id: 't2-calc-rounding',
  patch_id: 'pat-9a4b2c1d',
  base_sha: 'a94f21c8e2b4d90a',
  patch_hash: '8f9c2d41e7b0c82a19d4f7b02e61c4a1d',
  sandbox_type: 'docker',
  conclusion: 'VERIFIED_NO_REGRESSIONS',
  summary_markdown:
    '## Verification Evidence — `pat-9a4b2c1d`\n\n- **Sandbox:** `DockerSandboxRunner` (`--network none`, `--read-only`)\n- **Checks:** `py_compile` PASS · `pytest` 4/4 PASS · `ruff` PASS\n- **Obligations Re-verified:** `OBL-01` PASS · `OBL-02` PASS · `OBL-03` PASS\n- **Regressions:** **0 detected**',
  generated_at: NOW,
};

export const MOCK_GITHUB_REPOS: GitHubRepo[] = [
  {
    id: 1469769350,
    name: 'RepoContinuum',
    full_name: 'Abhilash2240/RepoContinuum',
    owner: 'Abhilash2240',
    private: false,
    description: 'Local-first repository-aware software maintenance assistant',
    html_url: 'https://github.com/Abhilash2240/RepoContinuum',
    default_branch: 'main',
    open_issues_count: 2,
  },
];

export const MOCK_GITHUB_ISSUES: GitHubIssue[] = [
  {
    id: 101,
    number: 42,
    title: 'Ensure ROUND_HALF_EVEN preserves Decimal serialization',
    body: 'Downstream rounding refactor must not reintroduce float() casts.',
    state: 'open',
    html_url: 'https://github.com/Abhilash2240/RepoContinuum/issues/42',
    user: { login: 'Abhilash2240', id: 1 },
    comments_count: 1,
    created_at: NOW,
    updated_at: NOW,
  },
];

export const MOCK_GITHUB_PRS: GitHubPullRequest[] = [
  {
    id: 201,
    number: 18,
    title: 'fix(billing): enforce ROUND_HALF_EVEN with Decimal invariant',
    state: 'open',
    html_url: 'https://github.com/Abhilash2240/RepoContinuum/pull/18',
    user: { login: 'Abhilash2240' },
    head_ref: 'rc/t2-calc-rounding',
    head_sha: '986353a2f7',
    base_ref: 'main',
    base_sha: 'a94f21c8e2',
    draft: true,
    created_at: NOW,
    updated_at: NOW,
  },
];

export const MOCK_APPROVALS: PublicationApproval[] = [
  {
    id: 'apr-01',
    repository_owner: 'Abhilash2240',
    repository_name: 'RepoContinuum',
    repository_id: 'billing-engine',
    task_id: 't2-calc-rounding',
    chain_id: 'chn-calc-001',
    patch_id: 'pat-9a4b2c1d',
    patch_hash: '8f9c2d41e7b0c82a19d4f7b02e61c4a1d',
    base_commit_sha: 'a94f21c8e2b4d90a',
    target_base_branch: 'main',
    proposed_head_branch: 'rc/t2-calc-rounding',
    verification_report_id: 'ev-4410ab9e',
    verification_run_id: 'vrun-4410ab9e',
    status: 'AWAITING_APPROVAL',
    created_at: NOW,
  },
];

export const MOCK_PUB_RUNS: PublicationRun[] = [];
export const MOCK_PUBLISHED_PRS: PublishedPullRequest[] = [];

export const MOCK_BENCHMARK_SUMMARY: BenchmarkSummary = {
  benchmark_id: 'bench-m6-seed42',
  executed_at: '2026-11-24T08:39:52Z',
  total_chains_in_corpus: 10,
  seed: 42,
  baselines: {
    baseline_a: {
      name: 'Baseline A (Isolated)',
      total_chains: 10,
      completed_chains: 0,
      total_tasks: 22,
      successful_tasks: 7,
      raw_results_file: 'benchmarks/results/raw/baseline_a.json',
      metrics: {
        task_chain_completion_rate: {
          metric_name: 'task_chain_completion_rate',
          value: 0,
          numerator: 0,
          denominator: 10,
          sample_size: 10,
          unit: 'ratio',
          description: 'Chains completed without regression',
        },
        obligation_regression_rate: {
          metric_name: 'obligation_regression_rate',
          value: 0.286,
          numerator: 4,
          denominator: 14,
          sample_size: 14,
          unit: 'ratio',
          description: 'Regressions across rechecked obligations',
        },
      },
    },
    baseline_b: {
      name: 'Baseline B (Planning Only)',
      total_chains: 10,
      completed_chains: 6,
      total_tasks: 22,
      successful_tasks: 18,
      raw_results_file: 'benchmarks/results/raw/baseline_b.json',
      metrics: {
        task_chain_completion_rate: {
          metric_name: 'task_chain_completion_rate',
          value: 0.6,
          numerator: 6,
          denominator: 10,
          sample_size: 10,
          unit: 'ratio',
          description: 'Chains completed without regression',
        },
        obligation_regression_rate: {
          metric_name: 'obligation_regression_rate',
          value: 0.214,
          numerator: 3,
          denominator: 14,
          sample_size: 14,
          unit: 'ratio',
          description: 'Regressions across rechecked obligations',
        },
      },
    },
    baseline_c: {
      name: 'Baseline C (Full RepoContinuum)',
      total_chains: 10,
      completed_chains: 10,
      total_tasks: 22,
      successful_tasks: 22,
      raw_results_file: 'benchmarks/results/raw/baseline_c.json',
      metrics: {
        task_chain_completion_rate: {
          metric_name: 'task_chain_completion_rate',
          value: 1,
          numerator: 10,
          denominator: 10,
          sample_size: 10,
          unit: 'ratio',
          description: 'Chains completed without regression',
        },
        obligation_regression_rate: {
          metric_name: 'obligation_regression_rate',
          value: 0,
          numerator: 0,
          denominator: 14,
          sample_size: 14,
          unit: 'ratio',
          description: 'Regressions across rechecked obligations',
        },
      },
    },
  },
};

export const MOCK_BENCHMARK_RUNS: BenchmarkRun[] = [
  {
    id: 'brun-c-42',
    baseline: 'C: Full RepoContinuum',
    corpus_id: 'm6-10-chains',
    total_chains: 10,
    completed_chains: 10,
    total_tasks: 22,
    successful_tasks: 22,
    regressions_count: 0,
    metrics: MOCK_BENCHMARK_SUMMARY.baselines.baseline_c.metrics,
    executed_at: '2026-11-24T08:39:52Z',
  },
];

export const MOCK_BENCHMARK_MARKDOWN = `# RepoContinuum — Milestone 6 Benchmark Report

**Protocol:** Controlled Synthetic Ablation Benchmark (Seed 42, 10 chains, 22 tasks)

| Metric | Baseline A (Isolated) | Baseline B (Planning Only) | Baseline C (RepoContinuum) |
|---|---|---|---|
| Task-Chain Completion | 0.0% (0/10) | 60.0% (6/10) | **100.0% (10/10)** |
| Task Success Rate | 31.8% (7/22) | 81.8% (18/22) | **100.0% (22/22)** |
| Obligation Regression Rate | 28.6% (4/14) | 21.4% (3/14) | **0.0% (0/14)** |
| Test Selection Recall | 60.5% (23/38) | 100.0% (38/38) | **100.0% (38/38)** |
| Cost per Successful Task | $0.0112 | $0.0075 | **$0.0102** |
`;
