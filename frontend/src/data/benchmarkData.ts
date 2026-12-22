export interface BenchmarkMetric {
  label: string;
  unit: string;
  baselineA: number;
  baselineB: number;
  baselineC: number;
  ratioA: string;
  ratioB: string;
  ratioC: string;
  lowerIsBetter?: boolean;
}

export const BENCHMARK_SUMMARY = {
  date: '2026-11-24 UTC',
  protocol: 'Controlled Synthetic Ablation Benchmark',
  seed: 42,
  chains: 10,
  tasks: 22,
  obligationsRechecked: 14,
  metrics: [
    {
      label: 'Task-Chain Completion',
      unit: '%',
      baselineA: 0,
      baselineB: 60,
      baselineC: 100,
      ratioA: '0/10',
      ratioB: '6/10',
      ratioC: '10/10',
    },
    {
      label: 'Task Success Rate',
      unit: '%',
      baselineA: 31.8,
      baselineB: 81.8,
      baselineC: 100,
      ratioA: '7/22',
      ratioB: '18/22',
      ratioC: '22/22',
    },
    {
      label: 'Obligation Regression Rate',
      unit: '%',
      baselineA: 28.6,
      baselineB: 21.4,
      baselineC: 0,
      ratioA: '4/14',
      ratioB: '3/14',
      ratioC: '0/14',
      lowerIsBetter: true,
    },
    {
      label: 'Regression-Free Chains',
      unit: '%',
      baselineA: 0,
      baselineB: 60,
      baselineC: 100,
      ratioA: '0/10',
      ratioB: '6/10',
      ratioC: '10/10',
    },
    {
      label: 'Retained Invariants',
      unit: '%',
      baselineA: 71.4,
      baselineB: 78.6,
      baselineC: 100,
      ratioA: '10/14',
      ratioB: '11/14',
      ratioC: '14/14',
    },
    {
      label: 'Test Selection Recall',
      unit: '%',
      baselineA: 60.5,
      baselineB: 100,
      baselineC: 100,
      ratioA: '23/38',
      ratioB: '38/38',
      ratioC: '38/38',
    },
    {
      label: 'Test Selection Precision',
      unit: '%',
      baselineA: 26.7,
      baselineB: 92.7,
      baselineC: 84.4,
      ratioA: '23/86',
      ratioB: '38/41',
      ratioC: '38/45',
    },
    {
      label: 'Active Req. Conformance',
      unit: '%',
      baselineA: 58.3,
      baselineB: 88.9,
      baselineC: 100,
      ratioA: '21/36',
      ratioB: '32/36',
      ratioC: '36/36',
    },
  ] as BenchmarkMetric[],
  telemetry: [
    { label: 'Avg Repair Attempts', a: '0.00', b: '0.00', c: '0.27' },
    { label: 'Median Task Latency', a: '6.61s', b: '10.28s', c: '18.28s' },
    { label: 'p95 Task Latency', a: '8.75s', b: '13.61s', c: '24.28s' },
    { label: 'Cost / Success Task', a: '$0.0112', b: '$0.0075', c: '$0.0102' },
  ],
};

export interface DagNode {
  id: string;
  label: string;
  role: string;
  status: 'verified' | 'gated' | 'repaired' | 'active';
  obligations: string[];
  files: string[];
  detail: string;
}

export interface DagChain {
  id: string;
  name: string;
  domain: string;
  baseSha: string;
  nodes: DagNode[];
}

export const DAG_CHAINS: DagChain[] = [
  {
    id: 'chn-calc',
    name: 'Numerical Precision Chain',
    domain: 'Decimal arithmetic & rounding invariants',
    baseSha: 'a94f21c8e2',
    nodes: [
      {
        id: 't1-calc-decimal',
        label: 't1-calc-decimal',
        role: 'Migrate currency math to Decimal',
        status: 'verified',
        obligations: [
          'OBL-01: Never introduce binary float in ledger sums',
          'OBL-02: Preserve exact string serialization for totals',
        ],
        files: ['billing/calc.py', 'tests/test_calc.py'],
        detail: 'Completed and locked into the immutable obligation ledger before downstream tasks unlock.',
      },
      {
        id: 't2-calc-rounding',
        label: 't2-calc-rounding',
        role: 'Apply HALF_EVEN rounding mode',
        status: 'repaired',
        obligations: [
          'OBL-03: Use ROUND_HALF_EVEN across invoice lines',
          'OBL-01: Re-verified Decimal invariant retained',
        ],
        files: ['billing/rounding.py', 'billing/calc.py'],
        detail: 'Initial candidate broke OBL-01. Verification emitted REGRESSION_DETECTED and repair loop converged in 1 attempt.',
      },
      {
        id: 't3-pr-gate',
        label: 'pub-gate-01',
        role: 'Human cryptographic approval',
        status: 'gated',
        obligations: [
          'SHA-256 patch hash bound to base commit a94f21c8e2',
          'Zero auto-merge enforced by policy reflection tests',
        ],
        files: ['github/publisher.py'],
        detail: 'Ready for explicit human sign-off. Any diff edit or base-branch movement immediately invalidates approval.',
      },
    ],
  },
  {
    id: 'chn-auth',
    name: 'Auth & Session Renewal',
    domain: 'Token validation & rotation safety',
    baseSha: 'd38c7f19b4',
    nodes: [
      {
        id: 't1-token-exp',
        label: 't1-token-expiry',
        role: 'Reject expired JWT refresh tokens',
        status: 'verified',
        obligations: [
          'OBL-11: Expired refresh token always returns HTTP 401',
          'OBL-12: Redact JWT secrets from verification logs',
        ],
        files: ['auth/tokens.py', 'tests/test_tokens.py'],
        detail: 'Isolated container run passed with zero network egress and secret redaction active.',
      },
      {
        id: 't2-session-renew',
        label: 't2-session-renew',
        role: 'Bind session renewal to new verifier',
        status: 'verified',
        obligations: [
          'OBL-13: Rotate session ID on every refresh call',
          'OBL-11: Upstream 401 invariant re-checked & intact',
        ],
        files: ['auth/sessions.py', 'tests/test_sessions.py'],
        detail: 'Dependency-aware selector ran all 4 linked test modules with 100% recall.',
      },
      {
        id: 't3-pub-auth',
        label: 'pub-gate-02',
        role: 'Branch & PR publication',
        status: 'active',
        obligations: [
          'Zero regressions across active ledger entries',
          'Standardized evidence markdown attached to PR body',
        ],
        files: ['github/pr_builder.py'],
        detail: 'Publisher interface strictly exposes branch/commit/PR creation only — merge and force-push omitted.',
      },
    ],
  },
];

export const MILESTONES = [
  {
    id: 'M1',
    title: 'AST Repository Intelligence',
    summary: 'Zero-execution Python AST indexing with symlink escape checks, import graph resolution, and deterministic snapshots.',
    tag: 'ast.parse only',
  },
  {
    id: 'M2',
    title: 'Task Chains & Obligation Ledger',
    summary: 'NetworkX DAG scheduling, cycle detection, gated transitions, and immutable acceptance criteria across restarts.',
    tag: 'SQLAlchemy + Alembic',
  },
  {
    id: 'M3',
    title: 'Fail-Closed Sandbox Verification',
    summary: 'Strict unified diff validator, SHA-256 hash checks, and Docker sandbox with --network none and dropped capabilities.',
    tag: 'Zero shell=True',
  },
  {
    id: 'M4',
    title: 'Bounded LLM Agent & Repair',
    summary: 'Gemini, OpenRouter & deterministic fake providers with untrusted-data boundaries and mandatory human plan approval.',
    tag: 'Prompt-injection guard',
  },
  {
    id: 'M5',
    title: 'Operations Console & GitHub Read',
    summary: 'React dashboard with HMAC-SHA256 webhook verification, delivery idempotency, and safe issue-to-chain import.',
    tag: 'Read-only GitHub App',
  },
  {
    id: 'M6',
    title: 'Cryptographic PR Gate & Benchmarks',
    summary: 'Hash-bound publication approvals, zero auto-merge policy, and reproducible 10-chain ablation benchmark suite.',
    tag: '100% completion',
  },
];

export const PIPELINE_STAGES = [
  { step: '01', name: 'AST Index', meta: '0 exec' },
  { step: '02', name: 'DAG Plan', meta: 'cycle-free' },
  { step: '03', name: 'Human Gate', meta: 'explicit' },
  { step: '04', name: 'Diff Patch', meta: 'SHA-256' },
  { step: '05', name: 'Sandbox', meta: '--net none' },
  { step: '06', name: 'PR Publish', meta: 'no merge' },
];

export const SAMPLE_DIFF_LINES = [
  { type: 'header', text: 'diff --git a/billing/rounding.py b/billing/rounding.py' },
  { type: 'header', text: '@@ -12,9 +12,11 @@ def round_invoice_total(amount: Decimal) -> Decimal:' },
  { type: 'ctx', text: '     """Round currency total while retaining Decimal precision."""' },
  { type: 'del', text: '-    return round(float(amount), 2)' },
  { type: 'add', text: '+    quantized = amount.quantize(Decimal("0.01"), rounding=ROUND_HALF_EVEN)' },
  { type: 'add', text: '+    return quantized' },
  { type: 'ctx', text: ' ' },
  { type: 'ctx', text: ' def serialize_total(amount: Decimal) -> str:' },
  { type: 'add', text: '+    # OBL-01 / OBL-02 preserved across task boundary' },
  { type: 'ctx', text: '     return format(round_invoice_total(amount), "f")' },
];
