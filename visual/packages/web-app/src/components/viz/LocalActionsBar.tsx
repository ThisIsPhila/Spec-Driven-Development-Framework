import React, { useEffect, useState } from 'react';
import { Activity, BarChart3, CheckCircle2, Loader2, Network, Terminal, X, XCircle } from 'lucide-react';

type LocalActionId = 'doctor' | 'refresh-metrics' | 'refresh-graph';

interface ActionRunResult {
  ok: boolean;
  action: LocalActionId;
  command: string;
  exitCode: number;
  durationMs: number;
  stdout: string;
  stderr: string;
  error?: string;
}

const ACTIONS: Array<{
  id: LocalActionId;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'doctor',
    label: 'Run Doctor',
    description: 'Validate specs, invariants, and hooks',
    icon: Activity,
  },
  {
    id: 'refresh-metrics',
    label: 'Refresh Metrics',
    description: 'Regenerate multi-harness usage report',
    icon: BarChart3,
  },
  {
    id: 'refresh-graph',
    label: 'Refresh Graph',
    description: 'Rebuild derived SDD artifact graph',
    icon: Network,
  },
];

export function LocalActionsBar({ projectId }: { projectId?: string }) {
  const [daemonReady, setDaemonReady] = useState(false);
  const [runningAction, setRunningAction] = useState<LocalActionId | null>(null);
  const [result, setResult] = useState<ActionRunResult | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/health', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        setDaemonReady(Boolean(data && data.status === 'ok' && data.mode === 'local'));
      })
      .catch(() => {
        if (active) setDaemonReady(false);
      });
    return () => {
      active = false;
    };
  }, [projectId]);

  if (!daemonReady) return null;

  const runAction = async (action: LocalActionId) => {
    if (runningAction) return;
    setRunningAction(action);
    try {
      const res = await fetch('/api/actions/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, projectId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResult({
          ok: false,
          action,
          command: action,
          exitCode: res.status,
          durationMs: 0,
          stdout: '',
          stderr: data?.error || `Request failed (${res.status})`,
        });
      } else {
        setResult(data as ActionRunResult);
      }
    } catch (err) {
      setResult({
        ok: false,
        action,
        command: action,
        exitCode: 1,
        durationMs: 0,
        stdout: '',
        stderr: err instanceof Error ? err.message : 'Unable to reach local daemon.',
      });
    } finally {
      setRunningAction(null);
    }
  };

  return (
    <div className="p-4 sdd-surface flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
          <div>
            <div className="font-mono-sdd text-[10px] uppercase tracking-wider" style={{ color: 'var(--ink-3)' }}>
              Local Daemon Actions · Loopback Allowlist
            </div>
            <div className="text-[13px] font-semibold">Live Repository Maintenance</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ACTIONS.map((item) => {
            const Icon = item.icon;
            const busy = runningAction === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={Boolean(runningAction)}
                onClick={() => void runAction(item.id)}
                title={item.description}
                className="px-3 py-1.5 font-mono-sdd text-[11px] uppercase cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap sdd-rule-all disabled:opacity-50"
                style={{
                  backgroundColor: busy ? 'var(--accent-soft)' : 'var(--paper)',
                  color: busy ? 'var(--accent)' : 'var(--ink)',
                }}
              >
                {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Icon className="w-3.5 h-3.5" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {result && (
        <div className="sdd-rule-all p-3 flex flex-col gap-2" style={{ backgroundColor: 'var(--paper)' }}>
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono-sdd text-[11px]">
            <div className="flex items-center gap-2">
              {result.ok ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--ok)' }} />
              ) : (
                <XCircle className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--danger)' }} />
              )}
              <span
                className="px-1.5 py-0.5 uppercase text-[10px] font-semibold"
                style={{
                  backgroundColor: result.ok ? 'var(--ok-soft)' : 'var(--danger-soft)',
                  color: result.ok ? 'var(--ok)' : 'var(--danger)',
                }}
              >
                {result.ok ? 'PASS' : `EXIT ${result.exitCode}`}
              </span>
              <code style={{ color: 'var(--ink)' }}>{result.command}</code>
              {result.durationMs > 0 && (
                <span style={{ color: 'var(--ink-3)' }}>({result.durationMs}ms)</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setResult(null)}
              aria-label="Dismiss action output"
              className="p-1 cursor-pointer"
              style={{ color: 'var(--ink-3)' }}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <pre
            className="font-mono-sdd text-[11px] leading-relaxed overflow-x-auto max-h-56 overflow-y-auto p-2.5 m-0 whitespace-pre-wrap break-words sdd-rule-all"
            style={{ backgroundColor: 'var(--paper-raised)', color: 'var(--ink-2)' }}
          >
            {[result.stdout, result.stderr].filter(Boolean).join('\n') || '(Command completed with no output)'}
          </pre>
        </div>
      )}
    </div>
  );
}
