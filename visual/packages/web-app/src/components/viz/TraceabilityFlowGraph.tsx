import React, { useCallback, useMemo, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
  MarkerType,
  type Node,
  type Edge,
  type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { AlertTriangle, CheckCircle2, Clock, Circle, FileCheck2, Layers, ShieldAlert } from 'lucide-react';
import type { PhaseRecord } from '@sdd/contracts';

type ColumnKind = 'req' | 'design' | 'task' | 'evidence';

interface TraceNodeData extends Record<string, unknown> {
  kind: ColumnKind;
  code: string;
  label: string;
  status?: string;
  badge?: string;
  warning?: 'unmapped' | 'orphan' | 'stale' | 'fail';
  dimmed?: boolean;
  selected?: boolean;
}

type TraceNode = Node<TraceNodeData, 'trace'>;

function TraceFlowNode({ data }: NodeProps<TraceNode>) {
  const borderColor = data.selected
    ? 'var(--accent)'
    : data.warning === 'orphan' || data.warning === 'fail'
      ? 'var(--danger)'
      : data.warning === 'unmapped' || data.warning === 'stale'
        ? 'var(--warn)'
        : 'var(--rule)';

  const bgColor = data.selected
    ? 'var(--accent-soft)'
    : data.warning === 'orphan' || data.warning === 'fail'
      ? 'var(--danger-soft)'
      : data.warning === 'unmapped' || data.warning === 'stale'
        ? 'var(--warn-soft)'
        : 'var(--paper-raised)';

  const kindLabel =
    data.kind === 'req'
      ? 'REQ'
      : data.kind === 'design'
        ? 'DESIGN'
        : data.kind === 'task'
          ? 'TASK'
          : 'EVIDENCE';

  return (
    <div
      className="px-3 py-2 w-[215px] transition-opacity duration-150 select-none"
      style={{
        backgroundColor: bgColor,
        border: `1.5px solid ${borderColor}`,
        color: 'var(--ink)',
        opacity: data.dimmed ? 0.25 : 1,
      }}
    >
      {data.kind !== 'req' && (
        <Handle
          type="target"
          position={Position.Left}
          style={{ width: 7, height: 7, background: 'var(--ink-2)', border: 'none' }}
        />
      )}

      <div className="flex items-center justify-between gap-1.5 mb-1">
        <span className="font-mono-sdd text-[10px] font-semibold uppercase tracking-wider truncate" style={{ color: 'var(--accent)' }}>
          {data.code}
        </span>
        <span className="inline-flex items-center gap-1 shrink-0">
          {data.warning && (
            <span
              className="font-mono-sdd text-[9px] uppercase px-1 py-0.5 font-semibold"
              style={{
                backgroundColor: data.warning === 'orphan' || data.warning === 'fail' ? 'var(--danger)' : 'var(--warn)',
                color: '#FFFFFF',
              }}
            >
              {data.warning}
            </span>
          )}
          {!data.warning && data.badge && (
            <span
              className="font-mono-sdd text-[9px] uppercase px-1 py-0.5"
              style={{
                backgroundColor:
                  data.badge === 'done' || data.badge === 'PASS' || data.badge === 'FRESH'
                    ? 'var(--ok-soft)'
                    : data.badge === 'doing' || data.badge === 'HEAD_MATCH'
                      ? 'var(--warn-soft)'
                      : 'var(--paper)',
                color:
                  data.badge === 'done' || data.badge === 'PASS' || data.badge === 'FRESH'
                    ? 'var(--ok)'
                    : data.badge === 'doing' || data.badge === 'HEAD_MATCH'
                      ? 'var(--warn)'
                      : 'var(--ink-2)',
                border: '1px solid var(--rule)',
              }}
            >
              {data.badge}
            </span>
          )}
          {!data.warning && !data.badge && (
            <span className="font-mono-sdd text-[9px] uppercase" style={{ color: 'var(--ink-3)' }}>
              {kindLabel}
            </span>
          )}
        </span>
      </div>

      <div className="flex items-start gap-1.5">
        {data.kind === 'task' && (
          data.status === 'done' ? (
            <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: 'var(--ok)' }} />
          ) : data.status === 'doing' ? (
            <Clock className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: 'var(--warn)' }} />
          ) : (
            <Circle className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: 'var(--ink-3)' }} />
          )
        )}
        {data.kind === 'evidence' && (
          <FileCheck2 className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: 'var(--accent)' }} />
        )}
        {data.kind === 'design' && (
          <Layers className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: 'var(--ink-2)' }} />
        )}
        <div className="text-[11px] leading-snug line-clamp-2" title={data.label}>
          {data.label}
        </div>
      </div>

      {data.kind !== 'evidence' && (
        <Handle
          type="source"
          position={Position.Right}
          style={{ width: 7, height: 7, background: 'var(--ink-2)', border: 'none' }}
        />
      )}
    </div>
  );
}

const NODE_TYPES = { trace: TraceFlowNode };

function parseDesignSections(content: string | undefined): Array<{ id: string; title: string; reqRefs: string[] }> {
  if (!content) return [];
  const sections: Array<{ id: string; title: string; reqRefs: string[] }> = [];
  const lines = content.split('\n');
  let current: { id: string; title: string; reqRefs: Set<string> } | null = null;

  for (const line of lines) {
    const h = line.match(/^#{2,3}\s+(.+)$/);
    if (h) {
      const title = h[1].trim();
      if (/^(overview|introduction|status|table of contents)$/i.test(title)) continue;
      current = {
        id: `design-${sections.length + 1}`,
        title,
        reqRefs: new Set(),
      };
      const inHeading = title.match(/\bREQ-[0-9.]+\b/gi) || [];
      for (const r of inHeading) current.reqRefs.add(r.toUpperCase());
      sections.push({ id: current.id, title: current.title, reqRefs: Array.from(current.reqRefs) });
      continue;
    }
    if (current) {
      const matches = line.match(/\bREQ-[0-9.]+\b/gi) || [];
      if (matches.length > 0) {
        const target = sections[sections.length - 1];
        for (const m of matches) {
          const upper = m.toUpperCase();
          if (!target.reqRefs.includes(upper)) target.reqRefs.push(upper);
        }
      }
    }
  }

  return sections.slice(0, 8);
}

function buildGraphModel(phase: PhaseRecord) {
  const reqs = phase.requirements || [];
  const tasks = phase.tasks || [];
  const evidence = phase.artifacts?.evidence || [];
  const designContent = phase.artifacts?.design?.content;
  const designStatus = phase.artifacts?.design?.status || 'PRESENT';
  const freshness = phase.metrics?.verificationAssurance?.freshness || 'UNLINKED';

  const parsedDesignSections = parseDesignSections(designContent);
  const designNodes =
    parsedDesignSections.length > 0
      ? parsedDesignSections
      : designContent
        ? [{ id: 'design-root', title: 'Architecture & Design (design.md)', reqRefs: reqs.map((r) => r.id) }]
        : [];

  const linkedReqIds = new Set<string>();
  for (const t of tasks) {
    for (const r of t.reqRefs || []) linkedReqIds.add(r.toUpperCase());
  }

  const baseNodes: TraceNode[] = [];
  const baseEdges: Edge[] = [];
  const rowGap = 86;
  const colX = { req: 16, design: 278, task: 540, evidence: 802 };

  // Column 0: Requirements
  reqs.forEach((req, idx) => {
    const isUnmapped = !linkedReqIds.has(req.id.toUpperCase());
    baseNodes.push({
      id: `req:${req.id}`,
      type: 'trace',
      position: { x: colX.req, y: 20 + idx * rowGap },
      data: {
        kind: 'req',
        code: req.id,
        label: req.title || req.id,
        warning: isUnmapped ? 'unmapped' : undefined,
        badge: isUnmapped ? undefined : 'MAPPED',
      },
    });
  });

  // Column 1: Design
  designNodes.forEach((sec, idx) => {
    baseNodes.push({
      id: `des:${sec.id}`,
      type: 'trace',
      position: { x: colX.design, y: 20 + idx * rowGap },
      data: {
        kind: 'design',
        code: `DES-${idx + 1}`,
        label: sec.title,
        badge: idx === 0 && /approved/i.test(designStatus) ? 'APPROVED' : undefined,
      },
    });
  });

  // Column 2: Tasks
  const reqIdSet = new Set(reqs.map((r) => r.id.toUpperCase()));
  tasks.forEach((task, idx) => {
    const validReqs = (task.reqRefs || []).filter((r) => reqIdSet.has(r.toUpperCase()));
    const isOrphan = reqs.length > 0 && validReqs.length === 0;
    baseNodes.push({
      id: `task:${task.id}`,
      type: 'trace',
      position: { x: colX.task, y: 20 + idx * rowGap },
      data: {
        kind: 'task',
        code: task.id,
        label: task.title || task.id,
        status: task.status,
        badge: isOrphan ? undefined : task.status,
        warning: isOrphan ? 'orphan' : undefined,
      },
    });
  });

  // Column 3: Evidence
  evidence.forEach((ev, idx) => {
    const res = ev.parsed?.result || 'UNKNOWN';
    const isFail = /fail|error/i.test(res);
    const isPass = /^pass(?:ed)?(?:\b|$)/i.test(res);
    const badgeLabel = isPass
      ? freshness === 'FRESH'
        ? 'FRESH'
        : freshness === 'HEAD_MATCH_ONLY'
          ? 'HEAD_MATCH'
          : 'PASS'
      : freshness === 'STALE'
        ? 'STALE'
        : res;

    baseNodes.push({
      id: `ev:${ev.id}`,
      type: 'trace',
      position: { x: colX.evidence, y: 20 + idx * rowGap },
      data: {
        kind: 'evidence',
        code: ev.filename.replace(/\.md$/i, ''),
        label: ev.title || ev.filename,
        badge: isFail ? undefined : badgeLabel,
        warning: isFail ? 'fail' : freshness === 'STALE' ? 'stale' : undefined,
      },
    });
  });

  const edgeKeys = new Set<string>();
  const addEdge = (source: string, target: string) => {
    const key = `${source}->${target}`;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);
    baseEdges.push({
      id: key,
      source,
      target,
      type: 'smoothstep',
      markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14 },
    });
  };

  // Wire REQ -> Design -> Task (or REQ -> Task directly when no Design nodes)
  const reqToDesignIds = new Map<string, string[]>();
  for (const sec of designNodes) {
    const matchedReqs = sec.reqRefs.filter((r) => reqIdSet.has(r.toUpperCase()));
    const targets = matchedReqs.length > 0 ? matchedReqs : designNodes.length === 1 ? reqs.map((r) => r.id) : [];
    for (const rId of targets) {
      const upper = rId.toUpperCase();
      addEdge(`req:${upper}`, `des:${sec.id}`);
      const list = reqToDesignIds.get(upper) || [];
      list.push(`des:${sec.id}`);
      reqToDesignIds.set(upper, list);
    }
  }

  for (const task of tasks) {
    for (const rRef of task.reqRefs || []) {
      const upper = rRef.toUpperCase();
      if (!reqIdSet.has(upper)) continue;
      const dIds = reqToDesignIds.get(upper);
      if (dIds && dIds.length > 0) {
        for (const dId of dIds) addEdge(dId, `task:${task.id}`);
      } else if (designNodes.length === 1) {
        addEdge(`req:${upper}`, `des:${designNodes[0].id}`);
        addEdge(`des:${designNodes[0].id}`, `task:${task.id}`);
      } else {
        addEdge(`req:${upper}`, `task:${task.id}`);
      }
    }
  }

  // Wire Task -> Evidence (and direct REQ -> Evidence fallback if taskRefs absent)
  const taskIdSet = new Set(tasks.map((t) => t.id));
  for (const ev of evidence) {
    let linkedAny = false;
    for (const tRef of ev.taskRefs || []) {
      if (taskIdSet.has(tRef)) {
        addEdge(`task:${tRef}`, `ev:${ev.id}`);
        linkedAny = true;
      }
    }
    if (!linkedAny) {
      for (const rRef of ev.reqRefs || []) {
        const upper = rRef.toUpperCase();
        const tasksForReq = tasks.filter((t) => (t.reqRefs || []).map((x) => x.toUpperCase()).includes(upper));
        if (tasksForReq.length > 0) {
          for (const t of tasksForReq) addEdge(`task:${t.id}`, `ev:${ev.id}`);
        } else if (reqIdSet.has(upper)) {
          addEdge(`req:${upper}`, `ev:${ev.id}`);
        }
      }
    }
  }

  const unmappedCount = reqs.filter((r) => !linkedReqIds.has(r.id.toUpperCase())).length;
  const orphanCount =
    reqs.length > 0
      ? tasks.filter((t) => !(t.reqRefs || []).some((r) => reqIdSet.has(r.toUpperCase()))).length
      : 0;

  return {
    baseNodes,
    baseEdges,
    stats: {
      reqs: reqs.length,
      design: designNodes.length,
      tasks: tasks.length,
      evidence: evidence.length,
      unmappedCount,
      orphanCount,
      freshness,
    },
  };
}

function collectLineage(selectedId: string, edges: Edge[]): { nodeIds: Set<string>; edgeIds: Set<string> } {
  const nodeIds = new Set<string>([selectedId]);
  const edgeIds = new Set<string>();

  // Upstream BFS
  const upQueue = [selectedId];
  const upVisited = new Set<string>([selectedId]);
  while (upQueue.length > 0) {
    const cur = upQueue.shift()!;
    for (const e of edges) {
      if (e.target === cur) {
        edgeIds.add(e.id);
        nodeIds.add(e.source);
        if (!upVisited.has(e.source)) {
          upVisited.add(e.source);
          upQueue.push(e.source);
        }
      }
    }
  }

  // Downstream BFS
  const downQueue = [selectedId];
  const downVisited = new Set<string>([selectedId]);
  while (downQueue.length > 0) {
    const cur = downQueue.shift()!;
    for (const e of edges) {
      if (e.source === cur) {
        edgeIds.add(e.id);
        nodeIds.add(e.target);
        if (!downVisited.has(e.target)) {
          downVisited.add(e.target);
          downQueue.push(e.target);
        }
      }
    }
  }

  return { nodeIds, edgeIds };
}

export interface TraceabilityFlowGraphProps {
  phase: PhaseRecord;
  height?: number;
}

export function TraceabilityFlowGraph({ phase, height = 430 }: TraceabilityFlowGraphProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const model = useMemo(() => buildGraphModel(phase), [phase]);

  const lineage = useMemo(() => {
    if (!selectedNodeId) return null;
    if (!model.baseNodes.some((n) => n.id === selectedNodeId)) return null;
    return collectLineage(selectedNodeId, model.baseEdges);
  }, [selectedNodeId, model]);

  const nodes = useMemo(
    () =>
      model.baseNodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          selected: selectedNodeId === node.id,
          dimmed: lineage ? !lineage.nodeIds.has(node.id) : false,
        },
      })),
    [model.baseNodes, selectedNodeId, lineage],
  );

  const edges = useMemo(
    () =>
      model.baseEdges.map((edge) => {
        const active = lineage ? lineage.edgeIds.has(edge.id) : false;
        const dimmed = lineage ? !active : false;
        return {
          ...edge,
          animated: active,
          style: {
            stroke: active ? 'var(--accent)' : 'var(--ink-3)',
            strokeWidth: active ? 2.2 : 1.2,
            opacity: dimmed ? 0.16 : active ? 1 : 0.65,
          },
        };
      }),
    [model.baseEdges, lineage],
  );

  const handleNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNodeId((prev) => (prev === node.id ? null : node.id));
  }, []);

  if (model.baseNodes.length === 0) {
    return (
      <div className="p-6 sdd-surface text-center text-[13px]" style={{ color: 'var(--ink-3)' }}>
        No traceability artifacts (requirements, design, tasks, or evidence) recorded for{' '}
        <code className="font-mono-sdd">{phase.id}</code> yet.
      </div>
    );
  }

  return (
    <div className="sdd-surface flex flex-col min-w-0">
      {/* Header / Lineage Summary Strip */}
      <div className="px-4 py-3 sdd-rule-b flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 font-mono-sdd text-[11px]">
          <span className="uppercase font-semibold" style={{ color: 'var(--ink)' }}>
            REQ ({model.stats.reqs}) → DESIGN ({model.stats.design}) → TASKS ({model.stats.tasks}) → EVIDENCE ({model.stats.evidence})
          </span>
          <span
            className="px-1.5 py-0.5 text-[10px] uppercase sdd-rule-all"
            style={{
              backgroundColor:
                model.stats.freshness === 'FRESH'
                  ? 'var(--ok-soft)'
                  : model.stats.freshness === 'STALE'
                    ? 'var(--warn-soft)'
                    : 'var(--paper)',
              color:
                model.stats.freshness === 'FRESH'
                  ? 'var(--ok)'
                  : model.stats.freshness === 'STALE'
                    ? 'var(--warn)'
                    : 'var(--ink-2)',
            }}
          >
            Freshness: {model.stats.freshness}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono-sdd text-[11px]">
          {model.stats.unmappedCount > 0 && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5"
              style={{ backgroundColor: 'var(--warn-soft)', color: 'var(--warn)' }}
            >
              <AlertTriangle className="w-3 h-3" /> {model.stats.unmappedCount} Unmapped REQ
            </span>
          )}
          {model.stats.orphanCount > 0 && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5"
              style={{ backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }}
            >
              <ShieldAlert className="w-3 h-3" /> {model.stats.orphanCount} Orphan Task
            </span>
          )}
          {selectedNodeId && (
            <button
              type="button"
              onClick={() => setSelectedNodeId(null)}
              className="px-2 py-0.5 uppercase cursor-pointer sdd-rule-all"
              style={{ backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
            >
              Reset Lineage
            </button>
          )}
        </div>
      </div>

      {/* Column Legend */}
      <div
        className="px-4 py-1.5 sdd-rule-b flex flex-wrap items-center justify-between gap-2 font-mono-sdd text-[10px] uppercase tracking-wider"
        style={{ backgroundColor: 'var(--paper)', color: 'var(--ink-3)' }}
      >
        <span>Click any node to highlight full upstream &amp; downstream lineage</span>
        <span>01 Requirements · 02 Design · 03 Tasks · 04 Evidence</span>
      </div>

      <div className="w-full" style={{ height: `${height}px`, backgroundColor: 'var(--paper)' }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          onNodeClick={handleNodeClick}
          onPaneClick={() => setSelectedNodeId(null)}
          fitView
          fitViewOptions={{ padding: 0.16 }}
          minZoom={0.35}
          maxZoom={1.5}
          proOptions={{ hideAttribution: true }}
        >
          <Background gap={20} size={1} color="var(--rule)" />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </div>
  );
}
