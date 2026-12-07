import React, { useMemo, useState } from 'react';
import { History, Shield, Terminal } from 'lucide-react';
import type { ProjectSnapshot } from '@sdd/contracts';
import { MarkdownViewer } from '../components/MarkdownViewer';
import { GitBranchDag, LocalActionsBar, TraceabilityFlowGraph } from '../components/viz';

export function GovernanceView({ snapshot }: { snapshot: ProjectSnapshot }) {
  const constitution = snapshot.framework?.constitution?.content || '';
  const configuredHooks = snapshot.hooks?.configured || [];
  const extractedGates = snapshot.hooks?.telemetry?.gatesList || [];
  const hooks =
    configuredHooks.length > 0
      ? configuredHooks
      : extractedGates.map((g) => ({
          name: g.name,
          exists: Boolean(snapshot.hooks?.installed),
        }));
  const runs = snapshot.hooks?.runs || snapshot.hooks?.telemetry?.records || [];
  const diagnostics = snapshot.diagnostics || [];
  const changelog = snapshot.changelog || [];

  const [tracePhaseId, setTracePhaseId] = useState<string>(
    snapshot.activePhaseId || snapshot.phases[0]?.id || '',
  );

  const selectedTracePhase = useMemo(
    () =>
      snapshot.phases.find((p) => p.id === tracePhaseId) ||
      snapshot.phases.find((p) => p.id === snapshot.activePhaseId) ||
      snapshot.phases[0] ||
      null,
    [snapshot.phases, snapshot.activePhaseId, tracePhaseId],
  );

  return (
    <div className="flex flex-col gap-8 pt-6">
      <div className="pb-4 sdd-rule-b">
        <div className="font-mono-sdd text-[11px] uppercase tracking-wider mb-1" style={{ color: 'var(--ink-3)' }}>
          04 — Constitution, Topology, Traceability &amp; Release History
        </div>
        <h1 className="font-semibold tracking-tight" style={{ fontSize: 'var(--t-h2)' }}>
          Governance &amp; Verification
        </h1>
      </div>

      {/* Loopback Local Actions Bar (auto-hides when not connected to local daemon) */}
      <LocalActionsBar projectId={snapshot.projectId} />

      {/* Interactive Traceability Flow Graph */}
      {selectedTracePhase && (
        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-mono-sdd text-[11px] uppercase tracking-wider" style={{ color: 'var(--ink-3)' }}>
                Interactive Lineage · @xyflow/react
              </div>
              <h2 className="text-[16px] font-semibold">Requirement-to-Evidence Traceability Graph</h2>
            </div>
            {snapshot.phases.length > 1 && (
              <select
                aria-label="Select phase for traceability graph"
                value={selectedTracePhase.id}
                onChange={(e) => setTracePhaseId(e.target.value)}
                className="font-mono-sdd text-[11px] px-2.5 py-1.5 sdd-rule-all cursor-pointer max-w-[260px] truncate"
                style={{ backgroundColor: 'var(--paper-raised)', color: 'var(--ink)' }}
              >
                {snapshot.phases.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} ({p.taskCounts.percent}%)
                  </option>
                ))}
              </select>
            )}
          </div>
          <TraceabilityFlowGraph phase={selectedTracePhase} height={420} />
        </section>
      )}

      {/* Git Branch / Commit DAG + Changelog Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 min-w-0">
          <GitBranchDag gitGraph={snapshot.gitGraph} />
        </section>

        <section className="lg:col-span-5 p-5 sdd-surface flex flex-col gap-4 min-w-0">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-mono-sdd text-[11px] uppercase tracking-wider" style={{ color: 'var(--ink-3)' }}>
                CHANGELOG.md
              </div>
              <h2 className="text-[15px] font-semibold">Release Timeline ({changelog.length})</h2>
            </div>
            <History className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          </div>

          {changelog.length > 0 ? (
            <div className="flex flex-col gap-4 max-h-[380px] overflow-y-auto pr-1">
              {changelog.map((entry, idx) => (
                <div
                  key={`${entry.version}-${idx}`}
                  className="pl-4 relative"
                  style={{ borderLeft: '2px solid var(--rule)' }}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full absolute -left-[6px] top-1.5"
                    style={{ backgroundColor: idx === 0 ? 'var(--accent)' : 'var(--ink-3)' }}
                  />
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span
                      className="font-mono-sdd text-[12px] font-semibold px-1.5 py-0.5"
                      style={{
                        backgroundColor: idx === 0 ? 'var(--accent-soft)' : 'var(--paper)',
                        color: idx === 0 ? 'var(--accent)' : 'var(--ink)',
                        border: '1px solid var(--rule)',
                      }}
                    >
                      v{entry.version}
                    </span>
                    {entry.date && (
                      <span className="font-mono-sdd text-[11px]" style={{ color: 'var(--ink-3)' }}>
                        {entry.date}
                      </span>
                    )}
                  </div>
                  {entry.highlights.length > 0 && (
                    <ul className="m-0 pl-4 flex flex-col gap-1 text-[12px]" style={{ color: 'var(--ink-2)' }}>
                      {entry.highlights.slice(0, 4).map((hl, hIdx) => (
                        <li key={hIdx} className="leading-snug">
                          {hl}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-[13px] sdd-rule-all" style={{ color: 'var(--ink-3)', backgroundColor: 'var(--paper)' }}>
              No <code className="font-mono-sdd">CHANGELOG.md</code> release entries extracted for this project.
            </div>
          )}
        </section>
      </div>

      {/* Hooks, Diagnostics & Project Constitution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 flex flex-col gap-4">
          <div className="p-5 sdd-surface">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-semibold">Configured Git Hooks</h2>
              <Terminal className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            </div>
            <div className="flex flex-col gap-2">
              {hooks.map((h) => (
                <div key={h.name} className="px-3 py-2 sdd-rule-all flex items-center justify-between font-mono-sdd text-[12px]">
                  <span>{h.name}</span>
                  <span style={{ color: h.exists ? 'var(--ok)' : 'var(--ink-3)' }}>
                    {h.exists ? 'INSTALLED' : 'NOT INSTALLED'}
                  </span>
                </div>
              ))}
              {hooks.length === 0 && (
                <p className="text-[13px]" style={{ color: 'var(--ink-3)' }}>No hook configuration extracted.</p>
              )}
            </div>
            <div className="mt-3 font-mono-sdd text-[11px]" style={{ color: 'var(--ink-3)' }}>
              Observed gate runs: {runs.length}
            </div>
          </div>

          <div className="p-5 sdd-surface">
            <h2 className="text-[15px] font-semibold mb-3">Extractor Diagnostics ({diagnostics.length})</h2>
            <div className="flex flex-col gap-2">
              {diagnostics.map((d, idx) => (
                <div key={idx} className="p-2.5 sdd-rule-all text-[12px] font-mono-sdd" style={{ backgroundColor: 'var(--paper)' }}>
                  <span className="uppercase mr-2" style={{ color: 'var(--accent)' }}>[{d.type}]</span>
                  <span>{d.message}</span>
                </div>
              ))}
              {diagnostics.length === 0 && (
                <p className="text-[13px]" style={{ color: 'var(--ink-3)' }}>No diagnostics reported.</p>
              )}
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 p-6 sdd-surface overflow-x-auto">
          <div className="flex items-center gap-2 mb-4 pb-3 sdd-rule-b">
            <Shield className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <h2 className="text-[15px] font-semibold">Project Constitution (.sdd/constitution.md)</h2>
          </div>
          {constitution ? (
            <MarkdownViewer content={constitution} />
          ) : (
            <p className="text-[13px]" style={{ color: 'var(--ink-3)' }}>Constitution document not present.</p>
          )}
        </section>
      </div>
    </div>
  );
}
