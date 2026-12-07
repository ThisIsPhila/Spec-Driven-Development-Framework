import React, { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { Activity, AlertCircle, ArrowRight, Bot, CheckCircle2, Clock, GitBranch, Layers, Sparkles } from 'lucide-react';
import type { PhaseRecord, ProjectSnapshot } from '@sdd/contracts';
import { KpiStrip } from '../components/KpiStrip';
import type { NavSection } from '../components/Masthead';

type MatrixFilter = 'all' | 'done' | 'doing' | 'todo';

interface OverviewViewProps {
  snapshot: ProjectSnapshot;
  onOpenPhase: (phaseId: string) => void;
  onNavigate: (sec: NavSection) => void;
}

export function OverviewView({ snapshot, onOpenPhase, onNavigate }: OverviewViewProps) {
  const [filter, setFilter] = useState<MatrixFilter>('all');
  const [hovered, setHovered] = useState<{ phase: string; id: string; title: string; status: string } | null>(null);

  const activePhase: PhaseRecord | undefined = useMemo(
    () => snapshot.phases.find((p) => p.id === snapshot.activePhaseId) || snapshot.phases[0],
    [snapshot],
  );

  const allTasks = useMemo(() => {
    const out: Array<{ phase: string; id: string; title: string; status: 'done' | 'doing' | 'todo' }> = [];
    for (const p of snapshot.phases) {
      for (const t of p.tasks || []) {
        out.push({ phase: p.id, id: t.id, title: t.title, status: t.status });
      }
    }
    return out;
  }, [snapshot]);

  const filteredTasks = useMemo(
    () => (filter === 'all' ? allTasks : allTasks.filter((t) => t.status === filter)),
    [allTasks, filter],
  );

  const inProgressTasks = useMemo(() => allTasks.filter((t) => t.status === 'doing'), [allTasks]);

  const phaseChartData = useMemo(
    () =>
      snapshot.phases.map((p) => ({
        id: p.id,
        short: p.id.replace(/^phase-0*(\d+)-.*/, 'P$1'),
        name: p.name,
        percent: p.taskCounts.percent,
        completed: p.taskCounts.completed,
        total: p.taskCounts.total,
        isActive: p.id === snapshot.activePhaseId,
      })),
    [snapshot],
  );

  const rollups = snapshot.telemetry?.rollups;
  const totalTokens =
    (rollups?.totalTokens.input || 0) +
    (rollups?.totalTokens.output || 0) +
    (rollups?.totalTokens.cache_read || 0) +
    (rollups?.totalTokens.cache_write || 0);

  const recentEvents = useMemo(
    () => [...(snapshot.telemetry?.attribution || [])].reverse().slice(0, 5),
    [snapshot],
  );

  const latestOnboard = snapshot.telemetry?.onboarding?.[snapshot.telemetry.onboarding.length - 1];
  const latestStart = snapshot.telemetry?.phaseStarts?.[snapshot.telemetry.phaseStarts.length - 1];

  const maxModelUsd = useMemo(
    () => Math.max(...(rollups?.byModel || []).map((m) => m.usd), 0.0001),
    [rollups],
  );

  const kpis = [
    {
      label: '01 · Overall Completion',
      value: `${snapshot.metrics.overallProgressPct}%`,
      detail: `${snapshot.metrics.completedTasks} of ${snapshot.metrics.totalTasks} tasks complete across ${snapshot.phases.length} phases`,
      tone: 'accent' as const,
    },
    {
      label: '02 · Active Sprint',
      value: activePhase ? `${activePhase.taskCounts.percent}%` : '—',
      detail: activePhase ? `${activePhase.id} (${activePhase.taskCounts.completed}/${activePhase.taskCounts.total})` : 'No active phase registered',
      delta: activePhase?.liveSource ? `Worktree: ${activePhase.liveSource.branch}` : undefined,
    },
    {
      label: '03 · Recorded API Spend',
      value: `$${(rollups?.totalUsd || 0).toFixed(3)}`,
      detail: totalTokens > 0 ? `${totalTokens.toLocaleString()} tokens across ${rollups?.byModel.length || 0} model(s)` : 'Run metrics.cjs usage & report to populate',
      tone: 'default' as const,
    },
    {
      label: '04 · Traceability Coverage',
      value: `${snapshot.metrics.traceabilityCoveragePct}%`,
      detail: `${snapshot.metrics.totalRequirements} requirements · ${snapshot.metrics.orphanTaskCount} orphan tasks`,
      tone: snapshot.metrics.traceabilityCoveragePct >= 80 ? ('ok' as const) : ('warn' as const),
    },
  ];

  const statusColor = (status: string) => {
    if (status === 'done') return 'var(--accent)';
    if (status === 'doing') return 'var(--warn)';
    return 'var(--neutral-data)';
  };

  return (
    <div className="flex flex-col gap-10">
      {/* Editorial 2-Column Hero Spread */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        <div className="lg:col-span-6 flex flex-col justify-between gap-6 lg:pr-8 lg:border-r" style={{ borderColor: 'var(--rule)' }}>
          <div>
            <div className="font-mono-sdd text-[11px] uppercase tracking-wider mb-3" style={{ color: 'var(--ink-3)' }}>
              SpecZero · Layer 0 Watchpoint · v{snapshot.framework?.version || '2.4.0'}
            </div>
            <h1
              className="font-semibold tracking-tight leading-[1.05] mb-4"
              style={{ fontSize: 'var(--t-display)' }}
            >
              {snapshot.projectName || snapshot.projectId || 'SpecZero Workspace'}
            </h1>
            <p className="text-[15px] max-w-xl" style={{ color: 'var(--ink-2)' }}>
              Your watchpoint from intent to proof. Canonical specifications, approval gates, requirement-to-task traceability, and multi-agent token &amp; API cost telemetry extracted directly from <code className="font-mono-sdd">.sdd/</code>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {activePhase && (
              <button
                type="button"
                onClick={() => onOpenPhase(activePhase.id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium cursor-pointer"
                style={{ backgroundColor: 'var(--accent)', color: '#FFFFFF' }}
              >
                <span>Inspect Active Phase</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('telemetry')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium cursor-pointer"
              style={{ border: '1px solid var(--ink)', color: 'var(--ink)' }}
            >
              <Sparkles className="w-4 h-4" />
              <span>Agent &amp; Cost Telemetry</span>
            </button>
          </div>

          {/* Git + Agent Attribution Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 sdd-rule-t text-[12px] font-mono-sdd">
            <div className="flex items-center gap-2" style={{ color: 'var(--ink-2)' }}>
              <GitBranch className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {snapshot.account?.branch || 'local'} @ {snapshot.account?.headCommit || 'HEAD'}
              </span>
            </div>
            <div className="truncate" style={{ color: 'var(--ink-2)' }}>
              {latestStart
                ? `Started by: ${latestStart.agent} (${latestStart.model})`
                : latestOnboard
                  ? `Onboarded: ${latestOnboard.agent} (${latestOnboard.model})`
                  : 'Agent attribution: run phase.sh onboard'}
            </div>
          </div>
        </div>

        {/* Right: Task Unit Matrix */}
        <div className="lg:col-span-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="text-[14px] font-semibold">
                Task execution matrix, one square per spec task
              </div>
              <div className="flex items-center">
                {(['all', 'done', 'doing', 'todo'] as MatrixFilter[]).map((key) => {
                  const active = filter === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFilter(key)}
                      className="px-2.5 py-1 text-[11px] font-mono-sdd uppercase cursor-pointer"
                      style={{
                        border: '1px solid var(--ink)',
                        marginLeft: key === 'all' ? 0 : -1,
                        backgroundColor: active ? 'var(--ink)' : 'transparent',
                        color: active ? 'var(--paper)' : 'var(--ink)',
                      }}
                    >
                      {key}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-3 sdd-surface max-h-[260px] overflow-y-auto flex flex-col gap-2" aria-label="Task execution unit matrix">
              {snapshot.phases.map((p) => {
                const phaseTasks = (p.tasks || []).filter((t) => filter === 'all' || t.status === filter);
                if (phaseTasks.length === 0) return null;
                const shortLabel = p.id.replace(/^phase-0*(\d+)-.*/, 'P$1');
                return (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 py-1.5 px-2"
                    style={{ borderBottom: '1px solid color-mix(in srgb, var(--rule) 55%, transparent)' }}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenPhase(p.id)}
                      title={p.name}
                      className="font-mono-sdd text-[11px] font-semibold w-10 shrink-0 text-left cursor-pointer hover:underline"
                      style={{ color: p.id === snapshot.activePhaseId ? 'var(--accent)' : 'var(--ink-2)' }}
                    >
                      {shortLabel}
                    </button>
                    <div className="flex flex-wrap gap-1.5 flex-1 min-w-0">
                      {phaseTasks.map((t, idx) => (
                        <button
                          key={`${p.id}-${t.id}-${idx}`}
                          type="button"
                          onMouseEnter={() => setHovered({ phase: p.id, id: t.id, title: t.title, status: t.status })}
                          onFocus={() => setHovered({ phase: p.id, id: t.id, title: t.title, status: t.status })}
                          onClick={() => onOpenPhase(p.id)}
                          title={`${p.id} · ${t.id}: ${t.title} (${t.status})`}
                          className="w-4 h-4 cursor-pointer transition-transform hover:scale-125 focus:scale-125"
                          style={{ backgroundColor: statusColor(t.status) }}
                        />
                      ))}
                    </div>
                    <span
                      className="font-mono-sdd text-[11px] w-10 text-right shrink-0"
                      style={{ color: p.taskCounts.percent === 100 ? 'var(--ok)' : 'var(--ink-2)' }}
                    >
                      {p.taskCounts.percent}%
                    </span>
                  </div>
                );
              })}
              {filteredTasks.length === 0 && (
                <div className="text-[13px] py-2 px-1" style={{ color: 'var(--ink-3)' }}>
                  No tasks match filter “{filter}”.
                </div>
              )}
            </div>

            <div className="mt-2.5 text-[12px] font-mono-sdd min-h-[20px]" style={{ color: 'var(--ink-2)' }}>
              {hovered ? (
                <span>
                  <strong>{hovered.id}</strong> ({hovered.status}) · {hovered.phase} — {hovered.title}
                </span>
              ) : (
                <span>
                  FIG. 01 · {allTasks.length} total tasks across {snapshot.phases.length} phases. Hover or click any cell to inspect its phase.
                </span>
              )}
            </div>

            <div className="mt-3 sdd-surface max-h-[154px] overflow-y-auto" aria-label="Phase task execution summary">
              <table className="w-full text-left border-collapse text-[12px]">
                <thead
                  className="sticky top-0 z-10 font-mono-sdd text-[10px] uppercase tracking-wider"
                  style={{
                    backgroundColor: 'var(--paper-raised)',
                    borderBottom: '1px solid var(--rule)',
                    color: 'var(--ink-3)',
                  }}
                >
                  <tr>
                    <th className="px-3 py-2">Phase</th>
                    <th className="px-2 py-2">Scope</th>
                    <th className="px-2 py-2 text-right">Done</th>
                    <th className="px-2 py-2 text-right">Doing</th>
                    <th className="px-2 py-2 text-right">Todo</th>
                    <th className="px-3 py-2 text-right">Progress</th>
                  </tr>
                </thead>
                <tbody className="font-mono-sdd text-[11px]">
                  {snapshot.phases.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => onOpenPhase(p.id)}
                      className="cursor-pointer transition-colors hover:bg-[var(--paper)]"
                      style={{ borderBottom: '1px solid var(--rule)' }}
                    >
                      <td className="px-3 py-2 font-medium truncate max-w-[180px]" title={p.name}>
                        {p.id}
                      </td>
                      <td className="px-2 py-2 uppercase" style={{ color: 'var(--ink-3)' }}>
                        {p.category}
                      </td>
                      <td className="px-2 py-2 text-right">{p.taskCounts.completed}</td>
                      <td className="px-2 py-2 text-right">{p.taskCounts.inProgress}</td>
                      <td className="px-2 py-2 text-right">{p.taskCounts.todo}</td>
                      <td className="px-3 py-2 text-right font-semibold" style={{ color: 'var(--accent)' }}>
                        {p.taskCounts.percent}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Giant 4-Column KPI Strip */}
      <KpiStrip items={kpis} />

      {/* High-Visibility Analytical Cards Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Card 1: Phase Velocity & Completion Bar Chart */}
        <div className="lg:col-span-5 p-5 sdd-surface flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-mono-sdd text-[11px] uppercase tracking-wider" style={{ color: 'var(--ink-3)' }}>
                FIG. 02 · Phase Completion
              </div>
              <h2 className="text-[16px] font-semibold">Progress Across Phases</h2>
            </div>
            <Layers className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
          </div>

          {phaseChartData.length > 0 ? (
            <div className="w-full h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={phaseChartData} margin={{ top: 8, right: 8, left: -18, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--rule)" vertical={false} />
                  <XAxis dataKey="short" tick={{ fontSize: 11, fill: 'var(--ink-2)' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--ink-2)' }} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--paper-raised)',
                      border: '1px solid var(--rule)',
                      fontSize: '12px',
                    }}
                    formatter={(value: number, _name: string, props: { payload?: { completed?: number; total?: number; name?: string } }) => [
                      `${value}% (${props.payload?.completed ?? 0}/${props.payload?.total ?? 0} tasks)`,
                      props.payload?.name || 'Phase',
                    ]}
                  />
                  <Bar
                    dataKey="percent"
                    cursor="pointer"
                    onClick={(entry) => {
                      if (entry?.id) onOpenPhase(String(entry.id));
                    }}
                  >
                    {phaseChartData.map((entry) => (
                      <Cell
                        key={entry.id}
                        fill={entry.isActive ? 'var(--accent)' : entry.percent === 100 ? 'var(--ok)' : 'var(--neutral-data)'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-[13px] py-10 text-center" style={{ color: 'var(--ink-3)' }}>
              No phases extracted yet.
            </p>
          )}
          <div className="font-mono-sdd text-[11px]" style={{ color: 'var(--ink-3)' }}>
            Click any bar to zoom into that phase&apos;s specs, tasks, and evidence.
          </div>
        </div>

        {/* Card 2: Agent & Model Cost Pulse */}
        <div className="lg:col-span-4 p-5 sdd-surface flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-mono-sdd text-[11px] uppercase tracking-wider" style={{ color: 'var(--ink-3)' }}>
                FIG. 03 · Agent &amp; Cost Pulse
              </div>
              <h2 className="text-[16px] font-semibold">Models &amp; Recent Activity</h2>
            </div>
            <Bot className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
          </div>

          <div className="flex flex-col gap-2.5">
            {(rollups?.byModel || []).slice(0, 4).map((m) => {
              const pct = Math.max(8, Math.round((m.usd / maxModelUsd) * 100));
              return (
                <div key={m.model} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2 font-mono-sdd text-[11px]">
                    <span className="truncate font-semibold">{m.model}</span>
                    <span className="shrink-0 flex items-center gap-1.5">
                      <span>${m.usd.toFixed(3)}</span>
                      <span
                        className="px-1 py-0.5 text-[9px] uppercase"
                        style={{
                          backgroundColor: m.provenance === 'measured' ? 'var(--ok-soft)' : 'var(--warn-soft)',
                          color: m.provenance === 'measured' ? 'var(--ok)' : 'var(--warn)',
                        }}
                      >
                        {m.provenance}
                      </span>
                    </span>
                  </div>
                  <div className="w-full h-1.5" style={{ backgroundColor: 'var(--neutral-data)' }}>
                    <div className="h-full" style={{ width: `${pct}%`, backgroundColor: 'var(--accent)' }} />
                  </div>
                </div>
              );
            })}
            {(!rollups?.byModel || rollups.byModel.length === 0) && (
              <p className="text-[12px]" style={{ color: 'var(--ink-3)' }}>
                No model spend recorded yet. Run <code className="font-mono-sdd">phase.sh usage &amp;&amp; phase.sh report --write</code>.
              </p>
            )}
          </div>

          {recentEvents.length > 0 && (
            <div className="pt-3 sdd-rule-t flex flex-col gap-1.5">
              <div className="font-mono-sdd text-[10px] uppercase tracking-wider" style={{ color: 'var(--ink-3)' }}>
                Latest Attribution Events
              </div>
              {recentEvents.slice(0, 3).map((ev, idx) => (
                <div key={`${ev.ts}-${idx}`} className="flex items-center justify-between gap-2 font-mono-sdd text-[11px]">
                  <span className="truncate">
                    <span style={{ color: 'var(--accent)' }}>{ev.event}</span> · {ev.agent}
                  </span>
                  <span className="shrink-0 truncate max-w-[110px]" style={{ color: 'var(--ink-3)' }}>
                    {ev.task || ev.phase || 'project'}
                  </span>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => onNavigate('telemetry')}
            className="self-start inline-flex items-center gap-1.5 font-mono-sdd text-[11px] uppercase tracking-wide cursor-pointer"
            style={{ color: 'var(--accent)' }}
          >
            <span>Open full telemetry</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Card 3: Watchpoint Attention & Readiness */}
        <div className="lg:col-span-3 p-5 sdd-surface flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-mono-sdd text-[11px] uppercase tracking-wider" style={{ color: 'var(--ink-3)' }}>
                Watchpoint Signals
              </div>
              <h2 className="text-[16px] font-semibold">Needs Attention</h2>
            </div>
            <Activity className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
          </div>

          <div className="flex flex-col gap-2.5 text-[12px]">
            <div className="p-3 sdd-rule-all flex items-start gap-2.5" style={{ backgroundColor: 'var(--paper)' }}>
              <Clock className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--warn)' }} />
              <div className="min-w-0">
                <div className="font-semibold">
                  {inProgressTasks.length} Task{inProgressTasks.length === 1 ? '' : 's'} In Progress
                </div>
                <div className="font-mono-sdd text-[11px] truncate" style={{ color: 'var(--ink-3)' }}>
                  {inProgressTasks[0] ? `${inProgressTasks[0].id}: ${inProgressTasks[0].title}` : 'No active doing tasks'}
                </div>
              </div>
            </div>

            <div className="p-3 sdd-rule-all flex items-start gap-2.5" style={{ backgroundColor: 'var(--paper)' }}>
              {snapshot.metrics.unmappedReqCount > 0 ? (
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--danger)' }} />
              ) : (
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--ok)' }} />
              )}
              <div className="min-w-0">
                <div className="font-semibold">
                  {snapshot.metrics.unmappedReqCount > 0
                    ? `${snapshot.metrics.unmappedReqCount} Unmapped Requirement(s)`
                    : 'All Requirements Mapped'}
                </div>
                <div className="font-mono-sdd text-[11px]" style={{ color: 'var(--ink-3)' }}>
                  {snapshot.metrics.orphanTaskCount} orphan task(s) · {snapshot.metrics.verificationAssurancePct}% verified
                </div>
              </div>
            </div>

            <div className="p-3 sdd-rule-all flex items-start gap-2.5" style={{ backgroundColor: 'var(--paper)' }}>
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--accent)' }} />
              <div className="min-w-0">
                <div className="font-semibold">Health Score: {snapshot.metrics.overallHealthScore}/100</div>
                <div className="font-mono-sdd text-[11px]" style={{ color: 'var(--ink-3)' }}>
                  {snapshot.hooks?.runs?.length || 0} recorded gate run(s)
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('governance')}
            className="self-start inline-flex items-center gap-1.5 font-mono-sdd text-[11px] uppercase tracking-wide cursor-pointer"
            style={{ color: 'var(--accent)' }}
          >
            <span>Inspect governance</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Phase Directory Cards */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="font-mono-sdd text-[11px] uppercase tracking-wider" style={{ color: 'var(--ink-3)' }}>
              Phases Ledger
            </div>
            <h2 className="font-semibold tracking-tight" style={{ fontSize: 'var(--t-h2)' }}>
              Active &amp; Archived Phases
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {snapshot.phases.map((phase) => (
            <button
              key={phase.id}
              type="button"
              onClick={() => onOpenPhase(phase.id)}
              className="text-left p-5 sdd-surface flex flex-col justify-between gap-4 cursor-pointer transition-colors hover:border-[var(--accent)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono-sdd text-[11px] uppercase px-1.5 py-0.5 sdd-rule-all" style={{ color: 'var(--ink-2)' }}>
                    {phase.category}
                  </span>
                  <span className="font-mono-sdd text-[12px] font-semibold" style={{ color: 'var(--accent)' }}>
                    {phase.taskCounts.percent}%
                  </span>
                </div>
                <div className="text-[15px] font-semibold leading-snug mb-1">{phase.name}</div>
                <div className="font-mono-sdd text-[11px]" style={{ color: 'var(--ink-3)' }}>
                  {phase.id}
                </div>
              </div>

              <div>
                <div className="w-full h-1.5 mb-2" style={{ backgroundColor: 'var(--neutral-data)' }}>
                  <div
                    className="h-full"
                    style={{ width: `${phase.taskCounts.percent}%`, backgroundColor: 'var(--accent)' }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono-sdd" style={{ color: 'var(--ink-2)' }}>
                  <span>{phase.taskCounts.completed}/{phase.taskCounts.total} tasks</span>
                  <span>{phase.requirements.length} REQs</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
