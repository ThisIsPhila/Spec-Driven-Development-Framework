import React, { useMemo } from 'react';
import { GitBranch, GitCommitHorizontal, FolderGit2 } from 'lucide-react';
import type { GitCommit, GitGraph } from '@sdd/contracts';

const LANE_COLORS = ['var(--accent)', 'var(--ok)', 'var(--warn)', 'var(--danger)', 'var(--ink-2)'];
const ROW_H = 38;
const LANE_W = 18;
const LEFT_PAD = 18;

interface PositionedCommit {
  commit: GitCommit;
  row: number;
  lane: number;
  color: string;
  isHead: boolean;
  isMerge: boolean;
  phaseBadge: string | null;
}

function extractPhaseBadge(commit: GitCommit): string | null {
  const hay = `${commit.refs.join(' ')} ${commit.subject}`;
  const m = hay.match(/\b(phase-\d{3})\b/i);
  return m ? m[1].toLowerCase() : null;
}

function isMainRef(refs: string[]): boolean {
  return refs.some((r) => /(?:^|\/|->\s*)(?:main|master)$/.test(r.trim()));
}

function layoutGitDag(commits: GitCommit[]) {
  const limited = commits.slice(0, 36);
  const activeLanes: Array<string | null> = [];
  const positioned: PositionedCommit[] = [];
  const bySha = new Map<string, PositionedCommit>();

  const allocateLane = (sha: string, preferZero: boolean): number => {
    const existing = activeLanes.indexOf(sha);
    if (existing !== -1) return existing;
    if (preferZero && (!activeLanes[0] || activeLanes[0] === sha)) {
      activeLanes[0] = sha;
      return 0;
    }
    const emptyIdx = activeLanes.findIndex((s, i) => i > 0 && s === null);
    if (emptyIdx !== -1) {
      activeLanes[emptyIdx] = sha;
      return emptyIdx;
    }
    if (!activeLanes[0]) {
      activeLanes[0] = sha;
      return 0;
    }
    activeLanes.push(sha);
    return activeLanes.length - 1;
  };

  limited.forEach((commit, row) => {
    const preferMain = row === 0 || isMainRef(commit.refs);
    const lane = allocateLane(commit.sha, preferMain);
    const isHead = commit.refs.some((r) => r.startsWith('HEAD'));
    const isMerge = commit.parents.length > 1;
    const node: PositionedCommit = {
      commit,
      row,
      lane,
      color: LANE_COLORS[lane % LANE_COLORS.length],
      isHead,
      isMerge,
      phaseBadge: extractPhaseBadge(commit),
    };
    positioned.push(node);
    bySha.set(commit.sha, node);

    // Advance lane expectations for parents
    const [firstParent, ...extraParents] = commit.parents;
    if (firstParent) {
      const existingFirst = activeLanes.indexOf(firstParent);
      if (existingFirst !== -1 && existingFirst !== lane) {
        activeLanes[lane] = null;
      } else {
        activeLanes[lane] = firstParent;
      }
    } else {
      activeLanes[lane] = null;
    }

    for (const parentSha of extraParents) {
      if (!activeLanes.includes(parentSha)) {
        const free = activeLanes.findIndex((s, i) => i > 0 && s === null);
        if (free !== -1) activeLanes[free] = parentSha;
        else activeLanes.push(parentSha);
      }
    }
  });

  const maxLane = Math.max(0, ...positioned.map((p) => p.lane));
  const railWidth = LEFT_PAD * 2 + (maxLane + 1) * LANE_W;

  const edges: Array<{ key: string; d: string; color: string; dashed: boolean }> = [];
  for (const node of positioned) {
    const x1 = LEFT_PAD + node.lane * LANE_W;
    const y1 = node.row * ROW_H + ROW_H / 2;
    node.commit.parents.forEach((parentSha, pIdx) => {
      const target = bySha.get(parentSha);
      if (!target) return;
      const x2 = LEFT_PAD + target.lane * LANE_W;
      const y2 = target.row * ROW_H + ROW_H / 2;
      const midY = y1 + (y2 - y1) * 0.5;
      const d = x1 === x2 ? `M ${x1} ${y1} L ${x2} ${y2}` : `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
      edges.push({
        key: `${node.commit.sha}-${parentSha}`,
        d,
        color: pIdx === 0 ? node.color : target.color,
        dashed: pIdx > 0,
      });
    });
  }

  return { positioned, edges, railWidth, totalHeight: positioned.length * ROW_H };
}

export function GitBranchDag({ gitGraph }: { gitGraph?: GitGraph }) {
  const commits = gitGraph?.commits || [];
  const branches = gitGraph?.branches || [];
  const worktrees = gitGraph?.worktrees || [];

  const dag = useMemo(() => layoutGitDag(commits), [commits]);

  return (
    <div className="p-5 sdd-surface flex flex-col gap-4 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-mono-sdd text-[11px] uppercase tracking-wider" style={{ color: 'var(--ink-3)' }}>
            Git Branch &amp; Phase Topology
          </div>
          <h2 className="text-[15px] font-semibold">Metro-Rail Commit DAG</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono-sdd text-[11px]">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 sdd-rule-all" style={{ backgroundColor: 'var(--paper)' }}>
            <GitBranch className="w-3 h-3" style={{ color: 'var(--accent)' }} /> {branches.length} branches
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 sdd-rule-all" style={{ backgroundColor: 'var(--paper)' }}>
            <GitCommitHorizontal className="w-3 h-3" style={{ color: 'var(--ok)' }} /> {commits.length} commits
          </span>
          {worktrees.length > 1 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5" style={{ backgroundColor: 'var(--ok-soft)', color: 'var(--ok)' }}>
              <FolderGit2 className="w-3 h-3" /> {worktrees.length} worktrees
            </span>
          )}
        </div>
      </div>

      {dag.positioned.length === 0 ? (
        <div className="py-8 text-center text-[13px] sdd-rule-all" style={{ color: 'var(--ink-3)', backgroundColor: 'var(--paper)' }}>
          No Git commit history extracted for this snapshot (static import or non-git directory).
        </div>
      ) : (
        <div className="sdd-rule-all overflow-x-auto max-h-[380px] overflow-y-auto" style={{ backgroundColor: 'var(--paper)' }}>
          <div className="relative min-w-[540px]" style={{ height: `${dag.totalHeight}px` }}>
            <svg
              width={dag.railWidth}
              height={dag.totalHeight}
              className="absolute left-0 top-0 pointer-events-none"
              aria-hidden="true"
            >
              {dag.edges.map((e) => (
                <path
                  key={e.key}
                  d={e.d}
                  fill="none"
                  stroke={e.color}
                  strokeWidth={1.75}
                  strokeDasharray={e.dashed ? '4 2.5' : undefined}
                  opacity={0.85}
                />
              ))}
              {dag.positioned.map((p) => {
                const cx = LEFT_PAD + p.lane * LANE_W;
                const cy = p.row * ROW_H + ROW_H / 2;
                return (
                  <g key={p.commit.sha}>
                    {p.isHead && <circle cx={cx} cy={cy} r={7.5} fill="none" stroke="var(--accent)" strokeWidth={1.5} />}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={p.isMerge ? 4.5 : 4}
                      fill={p.isMerge ? 'var(--paper)' : p.color}
                      stroke={p.color}
                      strokeWidth={2}
                    />
                  </g>
                );
              })}
            </svg>

            {dag.positioned.map((p) => (
              <div
                key={p.commit.sha}
                className="flex items-center justify-between gap-3 pr-3 text-[12px]"
                style={{
                  height: `${ROW_H}px`,
                  paddingLeft: `${dag.railWidth + 4}px`,
                  borderBottom: '1px solid var(--rule)',
                }}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono-sdd text-[11px] font-semibold shrink-0" style={{ color: 'var(--accent)' }}>
                    {p.commit.shortSha}
                  </span>
                  {p.commit.refs.slice(0, 2).map((ref) => (
                    <span
                      key={ref}
                      className="font-mono-sdd text-[10px] px-1.5 py-0.5 shrink-0 truncate max-w-[155px]"
                      style={{
                        backgroundColor: ref.includes('HEAD') ? 'var(--accent-soft)' : 'var(--paper-raised)',
                        color: ref.includes('HEAD') ? 'var(--accent)' : 'var(--ink-2)',
                        border: '1px solid var(--rule)',
                      }}
                    >
                      {ref}
                    </span>
                  ))}
                  {p.phaseBadge && (
                    <span
                      className="font-mono-sdd text-[10px] uppercase px-1.5 py-0.5 shrink-0"
                      style={{ backgroundColor: 'var(--ok-soft)', color: 'var(--ok)' }}
                    >
                      {p.phaseBadge}
                    </span>
                  )}
                  <span className="truncate" style={{ color: 'var(--ink)' }} title={p.commit.subject}>
                    {p.commit.subject}
                  </span>
                </div>

                <div className="font-mono-sdd text-[10px] shrink-0 hidden sm:flex items-center gap-2" style={{ color: 'var(--ink-3)' }}>
                  <span className="truncate max-w-[110px]">{p.commit.author}</span>
                  <span>{p.commit.date ? p.commit.date.slice(0, 10) : ''}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
