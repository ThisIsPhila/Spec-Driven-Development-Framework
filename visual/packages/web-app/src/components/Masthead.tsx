import React, { useState } from 'react';
import {
  SlidersHorizontal,
  X,
  Wifi,
  Cloud,
  HardDrive,
  FolderOpen,
  Sparkles,
  Plus,
} from 'lucide-react';
import type { ProjectSummary } from '@sdd/contracts';
import { THEMES, useTheme } from '../theme/ThemeProvider';
import { isCloudConfigured, resendVerification, signInCloud, signOutCloud, signUpCloud } from '../services/dataSource';

export type NavSection = 'overview' | 'phases' | 'telemetry' | 'governance' | 'skills';

const SECTIONS: Array<{ id: NavSection; num: string; label: string }> = [
  { id: 'overview', num: '01', label: 'Overview' },
  { id: 'phases', num: '02', label: 'Phases' },
  { id: 'telemetry', num: '03', label: 'Telemetry' },
  { id: 'governance', num: '04', label: 'Governance' },
  { id: 'skills', num: '05', label: 'Projects' },
];

interface MastheadProps {
  activeSection: NavSection;
  onSelectSection: (s: NavSection) => void;
  showLanding: boolean;
  onOpenLanding: () => void;
  onOpenConnect: () => void;
  drawerOpen: boolean;
  onSetDrawerOpen: (open: boolean) => void;
  projects: ProjectSummary[];
  activeProjectId: string | null;
  activeProjectSource?: ProjectSummary['source'] | null;
  onSelectProject: (p: ProjectSummary) => void;
  sseConnected: boolean;
  cloudUserEmail: string | null;
  onAuthChange: () => void;
}

function SourceBadge({ source, sseConnected }: { source?: ProjectSummary['source']; sseConnected: boolean }) {
  if (source === 'cloud') {
    return (
      <>
        <Cloud className="w-3 h-3" /> Cloud
      </>
    );
  }
  if (source === 'browser') {
    return (
      <>
        <FolderOpen className="w-3 h-3" /> Browser
      </>
    );
  }
  if (source === 'demo') {
    return (
      <>
        <Sparkles className="w-3 h-3" /> Demo
      </>
    );
  }
  return (
    <>
      <Wifi className="w-3 h-3" /> {sseConnected ? 'Live Local' : 'Local'}
    </>
  );
}

export function Masthead({
  activeSection,
  onSelectSection,
  showLanding,
  onOpenLanding,
  onOpenConnect,
  drawerOpen,
  onSetDrawerOpen,
  projects,
  activeProjectId,
  activeProjectSource,
  onSelectProject,
  sseConnected,
  cloudUserEmail,
  onAuthChange,
}: MastheadProps) {
  const { theme, setTheme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState<string | null>(null);

  const activeProject = projects.find((p) =>
    p.id === activeProjectId && (!activeProjectSource || p.source === activeProjectSource),
  ) || projects[0] || null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    setAuthBusy(true);
    setAuthMessage(null);
    const fn = authMode === 'signin' ? signInCloud : signUpCloud;
    const res = await fn(trimmedEmail, password);
    setAuthBusy(false);
    if (res.needsVerification) {
      setPendingVerifyEmail(trimmedEmail);
      setAuthMessage(res.error ?? `Verification email sent to ${trimmedEmail}. Open the link in it, then sign in.`);
      setPassword('');
      return;
    }
    if (res.error) {
      setAuthMessage(res.error);
    } else {
      setPendingVerifyEmail(null);
      setAuthMessage('Signed in.');
      setEmail('');
      setPassword('');
      onAuthChange();
    }
  };

  const handleResend = async () => {
    if (!pendingVerifyEmail) return;
    setAuthBusy(true);
    const err = await resendVerification(pendingVerifyEmail);
    setAuthBusy(false);
    setAuthMessage(err ?? `Verification email re-sent to ${pendingVerifyEmail}.`);
  };

  return (
    <>
      <header className="sticky top-3 z-40 px-3 sm:px-6 pointer-events-none">
        <div className="max-w-[1440px] mx-auto sdd-floating-bar rounded-lg pointer-events-auto">
          <div className="px-4 sm:px-6 h-12 flex items-center justify-between gap-3">
            {/* Left: Top-left SpecZero Brand Home Button + Active Project */}
            <div className="flex items-center gap-2.5 min-w-0 shrink">
              <button
                type="button"
                onClick={onOpenLanding}
                title="SpecZero Home"
                aria-label="SpecZero Home"
                className="inline-flex items-center gap-1.5 px-2 py-0.5 max-h-10 font-mono-sdd text-[11px] font-semibold uppercase tracking-wider cursor-pointer shrink-0 whitespace-nowrap"
                style={{
                  backgroundColor: showLanding ? 'var(--band-ink)' : 'transparent',
                  color: showLanding ? 'var(--band)' : 'var(--band-ink)',
                  border: '1px solid currentColor',
                }}
              >
                <span>S0</span>
                <span className="hidden sm:inline font-sans normal-case tracking-normal font-semibold">SpecZero</span>
              </button>
              <span className="text-[13px] font-medium truncate max-w-[150px] xl:max-w-[220px]">
                {showLanding ? 'Watchpoint' : activeProject ? activeProject.name : 'SpecZero'}
              </span>
              {!showLanding && activeProject && (
                <span
                  className="hidden md:inline-flex items-center gap-1 px-1.5 py-0.5 font-mono-sdd text-[10px] uppercase tracking-wider shrink-0 whitespace-nowrap"
                  style={{ border: '1px solid currentColor', opacity: 0.85 }}
                >
                  <SourceBadge source={activeProject.source} sseConnected={sseConnected} />
                </span>
              )}
            </div>

            {/* Center: Single-row non-wrapping editorial jump nav */}
            {!showLanding && activeProject && (
              <nav aria-label="Primary sections" className="hidden xl:flex items-center gap-1 shrink-0">
                {SECTIONS.map((sec) => {
                  const active = sec.id === activeSection;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => onSelectSection(sec.id)}
                      className="px-2.5 py-1 max-h-10 text-[12px] font-mono-sdd transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      style={{
                        backgroundColor: active ? 'var(--band-ink)' : 'transparent',
                        color: active ? 'var(--band)' : 'var(--band-ink)',
                      }}
                    >
                      <span className="opacity-75">{sec.num}</span>
                      <span className="font-sans text-[12px] font-medium">{sec.label}</span>
                    </button>
                  );
                })}
              </nav>
            )}

            {/* Right: Connect Project + Control panel */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenConnect}
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 max-h-10 text-[12px] font-mono-sdd cursor-pointer whitespace-nowrap shrink-0"
                style={{ border: '1px solid currentColor' }}
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span>Connect</span>
              </button>
              <button
                type="button"
                onClick={() => onSetDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1 max-h-10 text-[12px] font-medium cursor-pointer whitespace-nowrap shrink-0"
                style={{ backgroundColor: 'var(--band-ink)', color: 'var(--band)' }}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                <span>Control panel</span>
              </button>
            </div>
          </div>

          {/* Tablet/Laptop/Mobile section rail (never wraps) */}
          {!showLanding && activeProject && (
            <div
              className="xl:hidden overflow-x-auto px-4 sm:px-6 py-1.5 flex items-center gap-1.5"
              style={{ borderTop: '1px solid color-mix(in srgb, var(--band-ink) 20%, transparent)' }}
            >
              {SECTIONS.map((sec) => {
                const active = sec.id === activeSection;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => onSelectSection(sec.id)}
                    className="px-2.5 py-1 max-h-10 text-[11px] font-mono-sdd whitespace-nowrap shrink-0 cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--band-ink)' : 'transparent',
                      color: active ? 'var(--band)' : 'var(--band-ink)',
                    }}
                  >
                    {sec.num} {sec.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </header>

      {/* Slide-over Control Panel Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
          onClick={() => onSetDrawerOpen(false)}
        >
          <div
            className="w-full max-w-md h-full overflow-y-auto p-6 flex flex-col gap-6"
            style={{ backgroundColor: 'var(--paper-raised)', color: 'var(--ink)', borderLeft: '1px solid var(--rule)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 sdd-rule-b">
              <div>
                <div className="font-mono-sdd text-[11px] uppercase tracking-wider" style={{ color: 'var(--ink-3)' }}>
                  Control Panel
                </div>
                <h2 className="text-[18px] font-semibold">Workspace, Theme &amp; Cloud</h2>
              </div>
              <button
                type="button"
                onClick={() => onSetDrawerOpen(false)}
                aria-label="Close control panel"
                className="p-1.5 cursor-pointer sdd-rule-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Project Switcher */}
            <section>
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="font-mono-sdd text-[11px] uppercase tracking-wider" style={{ color: 'var(--ink-3)' }}>
                  Connected Projects ({projects.length})
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSetDrawerOpen(false);
                    onOpenConnect();
                  }}
                  className="font-mono-sdd text-[11px] uppercase px-2 py-0.5 sdd-rule-all cursor-pointer inline-flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Connect
                </button>
              </div>
              <div className="flex flex-col gap-1.5">
                {projects.map((p) => {
                  const selected = !showLanding && p.id === activeProject?.id && p.source === activeProject?.source;
                  return (
                    <button
                      key={`${p.source}:${p.id}`}
                      type="button"
                      onClick={() => {
                        onSelectProject(p);
                        onSetDrawerOpen(false);
                      }}
                      className="w-full text-left px-3 py-2.5 flex items-center justify-between gap-2 cursor-pointer"
                      style={{
                        border: selected ? '1px solid var(--accent)' : '1px solid var(--rule)',
                        backgroundColor: selected ? 'var(--accent-soft)' : 'var(--paper)',
                      }}
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium truncate">{p.name}</div>
                        <div className="font-mono-sdd text-[11px]" style={{ color: 'var(--ink-3)' }}>
                          {p.activePhaseId || 'No active phase'} · {p.overallProgressPct}%
                        </div>
                      </div>
                      <span className="font-mono-sdd text-[10px] uppercase px-1.5 py-0.5 sdd-rule-all shrink-0 flex items-center gap-1">
                        {p.source === 'cloud' ? (
                          <Cloud className="w-3 h-3" />
                        ) : p.source === 'browser' ? (
                          <FolderOpen className="w-3 h-3" />
                        ) : p.source === 'demo' ? (
                          <Sparkles className="w-3 h-3" />
                        ) : (
                          <HardDrive className="w-3 h-3" />
                        )}
                        {p.source}
                      </span>
                    </button>
                  );
                })}
                {projects.length === 0 && (
                  <p className="text-[13px]" style={{ color: 'var(--ink-3)' }}>
                    No projects connected yet. Click <strong>Connect</strong> to load a local <code className="font-mono-sdd">.sdd/</code> folder or GitHub repo.
                  </p>
                )}
              </div>
            </section>

            {/* Theme Switcher */}
            <section>
              <div className="font-mono-sdd text-[11px] uppercase tracking-wider mb-2" style={{ color: 'var(--ink-3)' }}>
                Editorial Theme (WCAG 2.2 AA)
              </div>
              <div className="grid grid-cols-1 gap-2">
                {THEMES.map((t) => {
                  const active = t.id === theme;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTheme(t.id)}
                      className="text-left px-3 py-2.5 flex items-center justify-between gap-3 cursor-pointer"
                      style={{
                        border: active ? '1px solid var(--accent)' : '1px solid var(--rule)',
                        backgroundColor: active ? 'var(--accent-soft)' : 'var(--paper)',
                      }}
                    >
                      <div>
                        <div className="text-[13px] font-medium">{t.label}</div>
                        <div className="text-[11px]" style={{ color: 'var(--ink-3)' }}>{t.desc}</div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {t.swatch.map((hex) => (
                          <span
                            key={hex}
                            className="w-4 h-4 inline-block"
                            style={{ backgroundColor: hex, border: '1px solid var(--rule)' }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Supabase Cloud Account */}
            <section className="pt-3 sdd-rule-t">
              <div className="font-mono-sdd text-[11px] uppercase tracking-wider mb-2" style={{ color: 'var(--ink-3)' }}>
                Cloud Account (Supabase + Vercel)
              </div>
              {cloudUserEmail ? (
                <div className="p-3 sdd-rule-all flex flex-col gap-2" style={{ backgroundColor: 'var(--paper)' }}>
                  <div className="text-[13px]">
                    Signed in as <strong className="font-mono-sdd">{cloudUserEmail}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await signOutCloud();
                      setAuthMessage(null);
                      setPendingVerifyEmail(null);
                      onAuthChange();
                    }}
                    className="self-start px-3 py-1.5 text-[12px] font-mono-sdd uppercase cursor-pointer sdd-rule-all"
                  >
                    Sign out
                  </button>
                </div>
              ) : !isCloudConfigured() ? (
                <div className="p-3 sdd-rule-all text-[12px]" style={{ backgroundColor: 'var(--paper)', color: 'var(--ink-2)' }}>
                  Running in <strong>Local &amp; Browser-First Mode</strong>. Configure{' '}
                  <code className="font-mono-sdd">VITE_SUPABASE_URL</code> and{' '}
                  <code className="font-mono-sdd">VITE_SUPABASE_ANON_KEY</code> (see{' '}
                  <code className="font-mono-sdd">.env.example</code>) to enable multi-device cloud account sync.
                </div>
              ) : (
                <form onSubmit={handleAuthSubmit} className="flex flex-col gap-2.5">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('signin');
                        setAuthMessage(null);
                      }}
                      className="flex-1 py-1.5 text-[12px] font-mono-sdd uppercase cursor-pointer"
                      style={{
                        border: '1px solid var(--ink)',
                        backgroundColor: authMode === 'signin' ? 'var(--ink)' : 'transparent',
                        color: authMode === 'signin' ? 'var(--paper)' : 'var(--ink)',
                      }}
                    >
                      Sign in
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('signup');
                        setAuthMessage(null);
                      }}
                      className="flex-1 py-1.5 text-[12px] font-mono-sdd uppercase cursor-pointer"
                      style={{
                        border: '1px solid var(--ink)',
                        backgroundColor: authMode === 'signup' ? 'var(--ink)' : 'transparent',
                        color: authMode === 'signup' ? 'var(--paper)' : 'var(--ink)',
                      }}
                    >
                      Create account
                    </button>
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="px-3 py-2 text-[13px] sdd-rule-all"
                    style={{ backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
                  />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password (min 8 chars)"
                    className="px-3 py-2 text-[13px] sdd-rule-all"
                    style={{ backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
                  />
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="py-2 text-[12px] font-mono-sdd uppercase tracking-wide cursor-pointer"
                    style={{ backgroundColor: 'var(--accent)', color: '#FFFFFF' }}
                  >
                    {authBusy ? 'Working...' : authMode === 'signin' ? 'Sign in to Cloud' : 'Create Cloud Account'}
                  </button>
                  {authMessage && (
                    <div className="text-[12px] font-mono-sdd" style={{ color: 'var(--accent)' }}>
                      {authMessage}
                    </div>
                  )}
                  {pendingVerifyEmail && (
                    <button
                      type="button"
                      onClick={handleResend}
                      disabled={authBusy}
                      className="self-start px-3 py-1.5 text-[12px] font-mono-sdd uppercase cursor-pointer sdd-rule-all"
                    >
                      Resend verification email
                    </button>
                  )}
                </form>
              )}
            </section>
          </div>
        </div>
      )}
    </>
  );
}
