import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  GitBranch,
  GitPullRequest,
  Lock,
  Play,
  RefreshCw,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';
import {
  BENCHMARK_SUMMARY,
  DAG_CHAINS,
  MILESTONES,
  PIPELINE_STAGES,
  SAMPLE_DIFF_LINES,
} from '../data/benchmarkData';

gsap.registerPlugin(ScrollTrigger);

interface ShowcaseLandingProps {
  onOpenConsole: () => void;
  apiOnline: boolean | null;
}

export const ShowcaseLanding: React.FC<ShowcaseLandingProps> = ({
  onOpenConsole,
  apiOnline,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeChainId, setActiveChainId] = useState(DAG_CHAINS[0].id);
  const activeChain =
    DAG_CHAINS.find((c) => c.id === activeChainId) ?? DAG_CHAINS[0];
  const [selectedNodeId, setSelectedNodeId] = useState(activeChain.nodes[1].id);
  const [gateApproved, setGateApproved] = useState(false);
  const [activeBaseline, setActiveBaseline] = useState<'all' | 'c' | 'b' | 'a'>('all');

  const selectedNode =
    activeChain.nodes.find((n) => n.id === selectedNodeId) ?? activeChain.nodes[0];

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.rc-hero-stagger', {
          y: 28,
          opacity: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
        });

        gsap.from('.rc-3d-frame', {
          scale: 0.92,
          opacity: 0,
          duration: 1.15,
          ease: 'power3.out',
          delay: 0.15,
          clearProps: 'transform',
        });

        gsap.utils.toArray<HTMLElement>('.rc-reveal').forEach((el) => {
          gsap.from(el, {
            y: 34,
            opacity: 0,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          });
        });
      }, containerRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const handleSelectChain = (chainId: string) => {
    setActiveChainId(chainId);
    const next = DAG_CHAINS.find((c) => c.id === chainId) ?? DAG_CHAINS[0];
    setSelectedNodeId(next.nodes[1]?.id ?? next.nodes[0].id);
  };

  return (
    <div ref={containerRef} className="rc-showcase">
      {/* APPLE-STYLE 3D HERO */}
      <section className="rc-hero">
        <div className="rc-hero-glow" aria-hidden="true" />
        <div className="rc-hero-glow-left" aria-hidden="true" />

        <div className="rc-hero-inner">
          <div className="rc-hero-copy">
            <div className="rc-status-line rc-hero-stagger">
              <span className="rc-pulse-dot" />
              <span>Milestones 1–6 Complete · Fail-Closed Verified</span>
            </div>

            <h1 className="rc-hero-title rc-hero-stagger">
              Software maintenance, choreographed.
            </h1>

            <p className="rc-hero-subtitle rc-hero-stagger">
              RepoContinuum indexes Python codebases with zero host execution,
              plans dependent changes as cycle-free DAGs, enforces immutable
              acceptance obligations, and verifies every patch inside a locked
              sandbox before you approve it.
            </p>

            <div className="rc-hero-actions rc-hero-stagger">
              <button
                type="button"
                className="rc-btn rc-btn-primary"
                onClick={onOpenConsole}
              >
                <Terminal size={16} />
                {apiOnline ? 'Open Live Console' : 'Open Interactive Console'}
                <ArrowRight size={16} />
              </button>
              <a href="#benchmarks" className="rc-btn rc-btn-ghost">
                <Activity size={16} />
                See Benchmark Results
              </a>
            </div>

            <div className="rc-hero-kpis rc-hero-stagger">
              <div className="rc-kpi">
                <div className="rc-kpi-value font-mono">100%</div>
                <div className="rc-kpi-label">Chain completion</div>
              </div>
              <div className="rc-kpi">
                <div className="rc-kpi-value rc-accent font-mono">0.0%</div>
                <div className="rc-kpi-label">Regressions</div>
              </div>
              <div className="rc-kpi">
                <div className="rc-kpi-value rc-pearl font-mono">100%</div>
                <div className="rc-kpi-label">Test recall</div>
              </div>
              <div className="rc-kpi">
                <div className="rc-kpi-value font-mono">$0.0102</div>
                <div className="rc-kpi-label">Cost / task</div>
              </div>
            </div>
          </div>

          {/* Classy Live Execution Preview Card (replaces 3D knot) */}
          <div className="rc-3d-frame">
            <div className="rc-glass rc-preview-deck">
              <div className="rc-preview-bar">
                <div className="rc-preview-dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="rc-preview-title font-mono">
                  repocontinuum · chn-calc-001
                </span>
                <span className="rc-chip rc-chip-pearl">Verified</span>
              </div>

              <div className="rc-preview-rows">
                {[
                  { id: 't1-calc-decimal', label: 'Migrate currency math to Decimal', status: 'Verified', pct: 100, tone: 'mint' },
                  { id: 't2-calc-rounding', label: 'Apply ROUND_HALF_EVEN policy', status: 'Repaired · 1', pct: 100, tone: 'iris' },
                  { id: 'pub-gate-01', label: 'Cryptographic PR approval gate', status: 'Ready', pct: 100, tone: 'coral' },
                ].map((row) => (
                  <div key={row.id} className="rc-preview-row">
                    <div className="rc-preview-row-top">
                      <div>
                        <div className="rc-preview-row-id font-mono">{row.id}</div>
                        <div className="rc-preview-row-label">{row.label}</div>
                      </div>
                      <span className={`rc-status-tag rc-status-${row.tone}`}>
                        {row.status}
                      </span>
                    </div>
                    <div className="rc-preview-track">
                      <div
                        className={`rc-preview-fill rc-preview-fill-${row.tone}`}
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="rc-preview-footer font-mono">
                <span>
                  <Lock size={12} /> sha256: 8f9c2d41
                </span>
                <span>
                  <CheckCircle2 size={12} /> 36/36 obligations
                </span>
                <span>
                  <GitPullRequest size={12} /> 0 auto-merge
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SIX-STAGE CONTINUUM STRIP */}
      <section className="rc-section rc-reveal">
        <div className="rc-glass rc-pipeline-strip">
          {PIPELINE_STAGES.map((stage) => (
            <div key={stage.step} className="rc-stage">
              <div className="rc-stage-index font-mono">{stage.step}</div>
              <div className="rc-stage-name">{stage.name}</div>
              <div className="rc-stage-meta font-mono">{stage.meta}</div>
            </div>
          ))}
        </div>
      </section>

      {/* INTERACTIVE DAG & OBLIGATION EXPLORER */}
      <section id="dag" className="rc-section rc-reveal">
        <div className="rc-section-head">
          <div>
            <h2 className="rc-section-title">Task Chains & Obligation Ledger</h2>
            <p className="rc-section-desc">
              Select a maintenance chain and inspect any node to trace upstream
              dependencies, preserved invariants, and bounded repair outcomes.
            </p>
          </div>
          <div className="rc-segmented">
            {DAG_CHAINS.map((chain) => (
              <button
                key={chain.id}
                type="button"
                className={chain.id === activeChainId ? 'active' : ''}
                onClick={() => handleSelectChain(chain.id)}
              >
                {chain.name}
              </button>
            ))}
          </div>
        </div>

        <div className="rc-dag-layout">
          <div className="rc-glass rc-dag-canvas">
            <div className="rc-dag-topbar font-mono">
              <span>
                <GitBranch size={14} className="rc-accent" /> {activeChain.id}
              </span>
              <span>base {activeChain.baseSha}</span>
            </div>

            <div className="rc-dag-track">
              {activeChain.nodes.map((node, index) => {
                const isSelected = node.id === selectedNode.id;
                return (
                  <React.Fragment key={node.id}>
                    <button
                      type="button"
                      className={`rc-node rc-node-${node.status} ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedNodeId(node.id)}
                    >
                      <div className="rc-node-head">
                        <span className="rc-node-dot" />
                        <span className="font-mono rc-node-id">{node.label}</span>
                      </div>
                      <div className="rc-node-role">{node.role}</div>
                      <div className="rc-node-meta font-mono">
                        {node.status === 'repaired'
                          ? 'repaired · 1 attempt'
                          : node.status}
                      </div>
                    </button>
                    {index < activeChain.nodes.length - 1 && (
                      <div className="rc-edge" aria-hidden="true">
                        <span className="rc-edge-pulse" />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          <aside className="rc-glass rc-inspector">
            <div className="rc-panel-header">
              <span className="font-mono rc-accent">{selectedNode.label}</span>
              <span
                className={`rc-chip rc-chip-${
                  selectedNode.status === 'verified' ? 'pearl' : 'accent'
                } font-mono`}
              >
                {selectedNode.status}
              </span>
            </div>
            <h3 className="rc-inspector-title">{selectedNode.role}</h3>
            <p className="rc-inspector-detail">{selectedNode.detail}</p>

            <div className="rc-inspector-block">
              <div className="rc-inspector-label">Tracked obligations</div>
              <ul className="rc-obligation-list">
                {selectedNode.obligations.map((obl) => (
                  <li key={obl}>
                    <ShieldCheck size={14} className="rc-accent" />
                    <span>{obl}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rc-inspector-block">
              <div className="rc-inspector-label">Touched modules</div>
              <div className="rc-file-pills">
                {selectedNode.files.map((file) => (
                  <span key={file} className="rc-file-pill font-mono">
                    {file}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* BENCHMARK ARENA */}
      <section id="benchmarks" className="rc-section rc-reveal">
        <div className="rc-section-head">
          <div>
            <h2 className="rc-section-title">Ablation Benchmark Arena</h2>
            <p className="rc-section-desc">
              Measured across {BENCHMARK_SUMMARY.chains} multi-task chains and{' '}
              {BENCHMARK_SUMMARY.tasks} sequential tasks ({BENCHMARK_SUMMARY.protocol},
              seed {BENCHMARK_SUMMARY.seed}, {BENCHMARK_SUMMARY.date}).
            </p>
          </div>
          <div className="rc-segmented">
            {[
              { id: 'all', label: 'All' },
              { id: 'a', label: 'A: Isolated' },
              { id: 'b', label: 'B: DAG Only' },
              { id: 'c', label: 'C: Full' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={activeBaseline === item.id ? 'active' : ''}
                onClick={() => setActiveBaseline(item.id as 'all' | 'c' | 'b' | 'a')}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rc-glass rc-benchmark-card">
          <div className="rc-legend">
            <span>
              <i className="rc-dot rc-dot-a" /> Baseline A (Isolated)
            </span>
            <span>
              <i className="rc-dot rc-dot-b" /> Baseline B (Planning Only)
            </span>
            <span>
              <i className="rc-dot rc-dot-c" /> Baseline C (RepoContinuum)
            </span>
          </div>

          <div className="rc-bars">
            {BENCHMARK_SUMMARY.metrics.map((metric) => (
              <div key={metric.label} className="rc-bar-group">
                <div className="rc-bar-title">
                  <span>{metric.label}</span>
                  {metric.lowerIsBetter && (
                    <span className="rc-lower-note">lower is better</span>
                  )}
                </div>

                {(activeBaseline === 'all' || activeBaseline === 'a') && (
                  <div className="rc-bar-row">
                    <span className="rc-bar-tag font-mono">A</span>
                    <div className="rc-bar-track">
                      <div
                        className="rc-bar-fill rc-fill-a"
                        style={{ width: `${Math.max(metric.baselineA, 2)}%` }}
                      />
                    </div>
                    <span className="rc-bar-val font-mono">
                      {metric.baselineA.toFixed(1)}% <em>({metric.ratioA})</em>
                    </span>
                  </div>
                )}

                {(activeBaseline === 'all' || activeBaseline === 'b') && (
                  <div className="rc-bar-row">
                    <span className="rc-bar-tag font-mono">B</span>
                    <div className="rc-bar-track">
                      <div
                        className="rc-bar-fill rc-fill-b"
                        style={{ width: `${Math.max(metric.baselineB, 2)}%` }}
                      />
                    </div>
                    <span className="rc-bar-val font-mono">
                      {metric.baselineB.toFixed(1)}% <em>({metric.ratioB})</em>
                    </span>
                  </div>
                )}

                {(activeBaseline === 'all' || activeBaseline === 'c') && (
                  <div className="rc-bar-row">
                    <span className="rc-bar-tag font-mono">C</span>
                    <div className="rc-bar-track">
                      <div
                        className="rc-bar-fill rc-fill-c"
                        style={{ width: `${Math.max(metric.baselineC, 2)}%` }}
                      />
                    </div>
                    <span className="rc-bar-val rc-bar-val-c font-mono">
                      {metric.baselineC.toFixed(1)}% <em>({metric.ratioC})</em>
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="rc-telemetry-strip">
            {BENCHMARK_SUMMARY.telemetry.map((item) => (
              <div key={item.label} className="rc-telemetry-cell">
                <div className="rc-telemetry-label">{item.label}</div>
                <div className="rc-telemetry-vals font-mono">
                  <span className="rc-muted">A {item.a}</span>
                  <span className="rc-muted">B {item.b}</span>
                  <span className="rc-accent">C {item.c}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CRYPTOGRAPHIC DIFF GATE */}
      <section className="rc-section rc-reveal">
        <div className="rc-section-head">
          <div>
            <h2 className="rc-section-title">Cryptographic Verification & PR Gate</h2>
            <p className="rc-section-desc">
              Every candidate diff is hash-bound to its base commit SHA, tested in
              isolation, and held for explicit human approval before publication.
            </p>
          </div>
        </div>

        <div className="rc-glass rc-diff-shell">
          <div className="rc-diff-header font-mono">
            <div className="rc-diff-meta">
              <span>sha256: 8f9c2d41e7b0…4a1d</span>
              <span>base: a94f21c8e2</span>
              <span>target: main</span>
            </div>
            <div className="rc-diff-badges">
              <span className="rc-chip rc-chip-pearl">pytest: 4/4 pass</span>
              <span className="rc-chip rc-chip-accent">0 regressions</span>
            </div>
          </div>

          <div className="rc-diff-body font-mono">
            {SAMPLE_DIFF_LINES.map((line, idx) => (
              <div
                key={idx}
                className={`rc-diff-line ${
                  line.type === 'add'
                    ? 'diff-add'
                    : line.type === 'del'
                    ? 'diff-del'
                    : line.type === 'header'
                    ? 'diff-header'
                    : ''
                }`}
              >
                {line.text}
              </div>
            ))}
          </div>

          <div className="rc-diff-footer">
            <div className="rc-gate-status">
              {gateApproved ? (
                <>
                  <CheckCircle2 size={16} className="rc-accent" />
                  <span>
                    Approval recorded — PR creation unlocked (merge & force-push remain disabled).
                  </span>
                </>
              ) : (
                <>
                  <Lock size={16} className="rc-pearl" />
                  <span>
                    Awaiting human sign-off. Editing this diff automatically invalidates approval.
                  </span>
                </>
              )}
            </div>
            <button
              type="button"
              className={`rc-btn ${gateApproved ? 'rc-btn-ghost' : 'rc-btn-primary'}`}
              onClick={() => setGateApproved((prev) => !prev)}
            >
              {gateApproved ? (
                <>
                  <RefreshCw size={15} /> Reset Gate
                </>
              ) : (
                <>
                  <Play size={15} /> Simulate Approval
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* MILESTONE BENTO */}
      <section className="rc-section rc-reveal">
        <div className="rc-section-head">
          <div>
            <h2 className="rc-section-title">Six-Milestone Architecture</h2>
            <p className="rc-section-desc">
              Built for deterministic reliability, strict sandboxing, and human
              sovereignty over every line that ships.
            </p>
          </div>
        </div>

        <div className="rc-bento">
          {MILESTONES.map((ms) => (
            <article key={ms.id} className="rc-glass rc-bento-card">
              <div className="rc-bento-top">
                <span className="rc-bento-id font-mono">{ms.id}</span>
                <span className="rc-chip rc-chip-subtle font-mono">{ms.tag}</span>
              </div>
              <h3 className="rc-bento-title">{ms.title}</h3>
              <p className="rc-bento-summary">{ms.summary}</p>
            </article>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="rc-cta rc-reveal">
        <div className="rc-glass rc-cta-card">
          <div>
            <div className="rc-cta-kicker">
              <Zap size={15} className="rc-accent" /> Explore all 9 console views
            </div>
            <h2 className="rc-cta-title">Launch the Interactive Console</h2>
            <p className="rc-cta-desc">
              Browse live preview state right here, or run{' '}
              <code className="font-mono">repocontinuum dashboard run</code> locally to
              connect directly to your repository.
            </p>
          </div>
          <button
            type="button"
            className="rc-btn rc-btn-primary"
            onClick={onOpenConsole}
          >
            Open Console
            <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </div>
  );
};
