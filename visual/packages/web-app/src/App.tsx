import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import type { ProjectSnapshot, ProjectSummary } from '@sdd/contracts';
import { ThemeProvider } from './theme/ThemeProvider';
import { Masthead, type NavSection } from './components/Masthead';
import { ConnectProjectModal } from './components/ConnectProjectModal';
import { LandingView } from './views/LandingView';
import { OverviewView } from './views/OverviewView';
import { PhaseExplorerView } from './views/PhaseExplorerView';
import { TelemetryView } from './views/TelemetryView';
import { GovernanceView } from './views/GovernanceView';
import { SkillsView } from './views/SkillsView';
import { DEMO_PROJECT_SNAPSHOT, DEMO_PROJECT_SUMMARY } from './data/demoSnapshot';
import {
  fetchCloudProjects,
  fetchCloudSnapshot,
  fetchLocalProjects,
  fetchLocalSnapshot,
  getBrowserSnapshot,
  getSupabaseClient,
  listBrowserProjects,
} from './services/dataSource';

interface LoadedSnapshot {
  project: ProjectSummary;
  data: ProjectSnapshot;
}

function WorkspaceApp() {
  const [section, setSection] = useState<NavSection>('overview');
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [activeProject, setActiveProject] = useState<ProjectSummary | null>(null);
  const [loadedSnapshot, setLoadedSnapshot] = useState<LoadedSnapshot | null>(null);
  const [selectedPhaseId, setSelectedPhaseId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sseConnected, setSseConnected] = useState(false);
  const [cloudUserEmail, setCloudUserEmail] = useState<string | null>(null);
  const [showLanding, setShowLanding] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const projectListRequest = useRef(0);
  const snapshotRequest = useRef(0);
  const cloudAccessVersion = useRef(0);
  const userPickedDemo = useRef(false);

  const snapshot = loadedSnapshot
    && loadedSnapshot.project.id === activeProject?.id
    && loadedSnapshot.project.source === activeProject.source
    && (activeProject.source !== 'cloud' || cloudUserEmail)
    ? loadedSnapshot.data
    : null;

  const loadProjects = useCallback(async (selectCloudId?: string) => {
    const request = ++projectListRequest.current;
    setError(null);
    const sb = getSupabaseClient();
    let email: string | null = null;
    if (sb) {
      const { data } = await sb.auth.getUser();
      email = data.user?.email ?? null;
    }
    const [localList, cloudList, browserList] = await Promise.all([
      fetchLocalProjects(),
      email ? fetchCloudProjects() : Promise.resolve([]),
      listBrowserProjects(),
    ]);
    if (projectListRequest.current !== request) return;
    setCloudUserEmail(email);
    // The demo is always present as its own project, listed after real projects,
    // and is the default view when the user has no projects of their own.
    const combined = [...localList, ...cloudList, ...browserList, DEMO_PROJECT_SUMMARY];
    const newCloudProject = cloudList.find((project) => project.id === selectCloudId);
    setProjects(combined);
    setActiveProject((prev) => {
      if (newCloudProject) return newCloudProject;
      if (prev?.source === 'demo') {
        // Once real projects exist, prefer the first one over the default demo.
        return combined.length > 1 && !userPickedDemo.current ? combined[0] : prev;
      }
      if (prev && combined.some((p) => p.id === prev.id && p.source === prev.source)) return prev;
      return combined[0] || null;
    });
    if (newCloudProject) setShowLanding(false);
  }, []);

  const loadSnapshot = useCallback(async (proj: ProjectSummary | null) => {
    const request = ++snapshotRequest.current;
    if (!proj) return;
    const cloudVersion = cloudAccessVersion.current;
    const isCurrent = () => snapshotRequest.current === request
      && (proj.source !== 'cloud' || cloudAccessVersion.current === cloudVersion);
    if (proj.source === 'demo') {
      setLoadedSnapshot({ project: proj, data: DEMO_PROJECT_SNAPSHOT });
      setSelectedPhaseId(DEMO_PROJECT_SNAPSHOT.activePhaseId);
      setLoading(false);
      return;
    }
    try {
      setError(null);
      let data: ProjectSnapshot | null = null;
      if (proj.source === 'cloud') {
        data = await fetchCloudSnapshot(proj.id);
      } else if (proj.source === 'browser') {
        data = await getBrowserSnapshot(proj.id);
      } else {
        data = await fetchLocalSnapshot(proj.id);
      }
      if (!isCurrent()) return;
      if (!data) {
        setError(`Could not load snapshot for ${proj.name}.`);
      } else {
        setLoadedSnapshot({ project: proj, data });
        setSelectedPhaseId((prev) =>
          prev && data.phases.some((p) => p.id === prev)
            ? prev
            : data.activePhaseId || data.phases[0]?.id || null,
        );
      }
    } catch (err) {
      if (isCurrent()) {
        setError(err instanceof Error ? err.message : 'Failed to fetch project snapshot.');
      }
    } finally {
      if (isCurrent()) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  useEffect(() => {
    const sb = getSupabaseClient();
    if (!sb) return;
    const { data: { subscription } } = sb.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        ++projectListRequest.current;
        ++cloudAccessVersion.current;
        userPickedDemo.current = false;
        setCloudUserEmail(null);
        setProjects((prev) => {
          const nonCloud = prev.filter((project) => project.source !== 'cloud');
          return nonCloud.some((p) => p.source === 'demo')
            ? nonCloud
            : [...nonCloud, DEMO_PROJECT_SUMMARY];
        });
        setActiveProject((prev) => (prev && prev.source !== 'cloud' ? prev : DEMO_PROJECT_SUMMARY));
        setLoadedSnapshot((prev) => (prev?.project.source === 'cloud' ? null : prev));
        void loadProjects();
        return;
      }
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        ++cloudAccessVersion.current;
        if (session?.user?.email) {
          setCloudUserEmail(session.user.email);
        }
        void loadProjects();
      }
    });
    return () => subscription.unsubscribe();
  }, [loadProjects]);

  useEffect(() => {
    loadSnapshot(activeProject);
  }, [activeProject, loadSnapshot]);

  // Live SSE updates for local-first mode
  useEffect(() => {
    if (activeProject?.source !== 'local') {
      setSseConnected(false);
      return;
    }
    const es = new EventSource('/api/events');
    es.addEventListener('connected', () => setSseConnected(true));
    es.addEventListener('snapshot-updated', () => {
      loadSnapshot(activeProject);
    });
    es.onerror = () => setSseConnected(false);
    return () => es.close();
  }, [activeProject, loadSnapshot]);

  const handleOpenPhase = (phaseId: string) => {
    setSelectedPhaseId(phaseId);
    setSection('phases');
  };

  const handleLaunchDemo = () => {
    userPickedDemo.current = true;
    setError(null);
    setProjects((prev) =>
      prev.some((p) => p.source === 'demo' && p.id === DEMO_PROJECT_SUMMARY.id)
        ? prev
        : [...prev, DEMO_PROJECT_SUMMARY],
    );
    setActiveProject(DEMO_PROJECT_SUMMARY);
    setLoadedSnapshot({ project: DEMO_PROJECT_SUMMARY, data: DEMO_PROJECT_SNAPSHOT });
    setSelectedPhaseId(DEMO_PROJECT_SNAPSHOT.activePhaseId);
    setSection('overview');
    setShowLanding(false);
    setLoading(false);
  };

  const handleProjectImported = (
    summary: ProjectSummary,
    importedSnapshot: ProjectSnapshot,
  ) => {
    userPickedDemo.current = false;
    setError(null);
    if (summary.source === 'cloud') {
      setSelectedPhaseId(null);
      setSection('overview');
      void loadProjects(summary.id);
      return;
    }
    setProjects((prev) => {
      const filtered = prev.filter((p) => !(p.id === summary.id && p.source === summary.source));
      return [summary, ...filtered];
    });
    setActiveProject(summary);
    setLoadedSnapshot({ project: summary, data: importedSnapshot });
    setSelectedPhaseId(importedSnapshot.activePhaseId || importedSnapshot.phases[0]?.id || null);
    setSection('overview');
    setShowLanding(false);
    setLoading(false);
  };

  const handleSelectProject = (p: ProjectSummary) => {
    userPickedDemo.current = p.source === 'demo';
    setActiveProject(p);
    setSelectedPhaseId(null);
    setShowLanding(false);
  };

  const showWorkspace = !showLanding && Boolean(snapshot);

  return (
    <div className="min-h-screen flex flex-col">
      <Masthead
        activeSection={section}
        onSelectSection={setSection}
        showLanding={!showWorkspace}
        onOpenLanding={() => setShowLanding(true)}
        onOpenConnect={() => setConnectOpen(true)}
        drawerOpen={drawerOpen}
        onSetDrawerOpen={setDrawerOpen}
        projects={projects}
        activeProjectId={activeProject?.id ?? null}
        activeProjectSource={activeProject?.source ?? null}
        onSelectProject={handleSelectProject}
        sseConnected={sseConnected}
        cloudUserEmail={cloudUserEmail}
        onAuthChange={() => void loadProjects()}
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 pb-16">
        {error && (
          <div
            className="mt-6 p-4 sdd-rule-all flex items-center justify-between gap-3 text-[13px]"
            style={{ backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }}
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => loadSnapshot(activeProject)}
              className="px-3 py-1 font-mono-sdd text-[11px] uppercase cursor-pointer sdd-rule-all inline-flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> Retry
            </button>
          </div>
        )}

        {loading && !snapshot && !showLanding ? (
          <div className="py-20 text-center font-mono-sdd text-[13px]" style={{ color: 'var(--ink-3)' }}>
            Loading SDD workspace snapshot...
          </div>
        ) : !showWorkspace ? (
          <LandingView
            onLaunchDemo={handleLaunchDemo}
            onOpenConnect={() => setConnectOpen(true)}
            onOpenAuth={() => setDrawerOpen(true)}
            cloudUserEmail={cloudUserEmail}
            hasProjects={Boolean(snapshot)}
            onReturnToWorkspace={() => setShowLanding(false)}
          />
        ) : (
          snapshot && (
            <>
              {section === 'overview' && (
                <OverviewView snapshot={snapshot} onOpenPhase={handleOpenPhase} onNavigate={setSection} />
              )}
              {section === 'phases' && (
                <PhaseExplorerView
                  snapshot={snapshot}
                  selectedPhaseId={selectedPhaseId}
                  onSelectPhase={setSelectedPhaseId}
                />
              )}
              {section === 'telemetry' && <TelemetryView snapshot={snapshot} />}
              {section === 'governance' && <GovernanceView snapshot={snapshot} />}
              {section === 'skills' && (
                <SkillsView
                  snapshot={snapshot}
                  projects={projects}
                  activeProjectId={activeProject?.id ?? null}
                  onSelectProject={handleSelectProject}
                />
              )}
            </>
          )
        )}
      </main>

      <ConnectProjectModal
        open={connectOpen}
        onClose={() => setConnectOpen(false)}
        onImported={handleProjectImported}
        cloudUserEmail={cloudUserEmail}
      />
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <WorkspaceApp />
    </ThemeProvider>
  );
}

export default App;
