import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar,
  FolderKanban,
  Maximize2,
  Minimize2,
  Palette,
  Settings as SettingsIcon,
  X,
} from 'lucide-react';
import {
  ActiveScreen,
  AppSettings,
  AppState,
  DiaryEntry,
  PastelColor,
  PatternItem,
  Project,
  YarnItem,
} from './types';
import { INITIAL_STATE } from './data/initialData';
import { formatDateISO, loadState, saveState, uid } from './utils/storage';
import { ProjectsScreen } from './components/ProjectsScreen';
import { CounterScreen } from './components/CounterScreen';
import { PatternsScreen } from './components/PatternsScreen';
import { CalendarScreen } from './components/CalendarScreen';
import { YarnScreen } from './components/YarnScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { YarnMascotSvg } from './components/CraftIcons';

export function App() {
  const [state, setState] = useState<AppState>(() => loadState(INITIAL_STATE));
  const [screen, setScreen] = useState<ActiveScreen>('projects');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const hydratedFromServerRef = useRef(false);
  const fullscreenSupported =
    typeof document !== 'undefined' && Boolean(document.fullscreenEnabled);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenEnabled) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }, []);

  // Load persisted data from Node.js server (data/amiami-data.json) if available
  useEffect(() => {
    let cancelled = false;
    fetch('/api/state')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.projects)) {
          hydratedFromServerRef.current = true;
          setState({
            ...INITIAL_STATE,
            ...data,
            settings: { ...INITIAL_STATE.settings, ...(data.settings ?? {}) },
          });
        } else {
          hydratedFromServerRef.current = true;
        }
      })
      .catch(() => {
        hydratedFromServerRef.current = true;
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Save to localStorage and sync to Node.js server
  useEffect(() => {
    saveState(state);
    if (!hydratedFromServerRef.current) return;
    const timer = window.setTimeout(() => {
      fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state),
      }).catch(() => {
        // Offline or running without Node.js API server; localStorage still persists
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.settings.theme);
  }, [state.settings.theme]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const activeProject =
    state.projects.find((p) => p.id === activeProjectId) || state.projects[0] || null;

  const handleSelectProject = (projectId: string) => {
    setActiveProjectId(projectId);
    setScreen('counter');
  };

  const handleAddProject = (project: Project) => {
    setState((prev) => ({
      ...prev,
      projects: [project, ...prev.projects],
    }));
    notify(`「${project.name}」を作成しました`);
  };

  const handleUpdateProject = useCallback(
    (
      updated: Project,
      rowDeltaForLog?: { partName: string; partColor: PastelColor; delta: number }
    ) => {
      setState((prev) => {
        let nextLogs = prev.dailyLogs;
        if (rowDeltaForLog && rowDeltaForLog.delta > 0) {
          const today = formatDateISO();
          const existingIdx = prev.dailyLogs.findIndex(
            (l) =>
              l.date === today &&
              l.projectId === updated.id &&
              l.partName === rowDeltaForLog.partName
          );
          if (existingIdx >= 0) {
            nextLogs = prev.dailyLogs.map((l, idx) =>
              idx === existingIdx
                ? { ...l, rowsAdded: l.rowsAdded + rowDeltaForLog.delta }
                : l
            );
          } else {
            nextLogs = [
              {
                id: uid('log'),
                date: today,
                projectId: updated.id,
                projectName: updated.name,
                partName: rowDeltaForLog.partName,
                partColor: rowDeltaForLog.partColor,
                rowsAdded: rowDeltaForLog.delta,
              },
              ...prev.dailyLogs,
            ];
          }
        }

        return {
          ...prev,
          projects: prev.projects.map((p) => (p.id === updated.id ? updated : p)),
          dailyLogs: nextLogs,
        };
      });
    },
    []
  );

  const handleToggleComplete = (projectId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const nextStatus = p.status === 'completed' ? 'in_progress' : 'completed';
        return {
          ...p,
          status: nextStatus,
          completedDate: nextStatus === 'completed' ? formatDateISO() : undefined,
        };
      }),
    }));
  };

  const handleDeleteProject = (projectId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== projectId),
    }));
    notify('プロジェクトを削除しました');
  };

  const handleAddPattern = (item: PatternItem) => {
    setState((prev) => ({ ...prev, patterns: [item, ...prev.patterns] }));
    notify('編み図・資料を登録しました');
  };

  const handleDeletePattern = (id: string) => {
    setState((prev) => ({ ...prev, patterns: prev.patterns.filter((p) => p.id !== id) }));
  };

  const handleAddDiary = (entry: DiaryEntry) => {
    setState((prev) => ({ ...prev, diaryEntries: [entry, ...prev.diaryEntries] }));
    notify('日記を保存しました');
  };

  const handleDeleteDiary = (id: string) => {
    setState((prev) => ({
      ...prev,
      diaryEntries: prev.diaryEntries.filter((d) => d.id !== id),
    }));
  };

  const handleAddYarn = (yarn: YarnItem) => {
    setState((prev) => ({ ...prev, yarns: [yarn, ...prev.yarns] }));
    notify('毛糸を追加しました');
  };

  const handleUpdateYarnBalls = (id: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      yarns: prev.yarns.map((y) =>
        y.id === id ? { ...y, balls: Math.max(0, y.balls + delta) } : y
      ),
    }));
  };

  const handleDeleteYarn = (id: string) => {
    setState((prev) => ({ ...prev, yarns: prev.yarns.filter((y) => y.id !== id) }));
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const navigate = (next: ActiveScreen) => {
    setScreen(next);
    setDrawerOpen(false);
  };

  return (
    <div className="app-viewport">
      <div className="app-shell">
        {screen === 'projects' && (
          <ProjectsScreen
            projects={state.projects}
            dailyLogs={state.dailyLogs}
            diaryEntries={state.diaryEntries}
            onOpenDrawer={() => setDrawerOpen(true)}
            onSelectProject={handleSelectProject}
            onAddProject={handleAddProject}
            onToggleComplete={handleToggleComplete}
            onDeleteProject={handleDeleteProject}
            onOpenCalendar={() => setScreen('calendar')}
            fullscreenSupported={fullscreenSupported}
            isFullscreen={isFullscreen}
            onToggleFullscreen={toggleFullscreen}
          />
        )}

        {screen === 'counter' && activeProject && (
          <CounterScreen
            project={activeProject}
            patterns={state.patterns}
            settings={state.settings}
            onBack={() => setScreen('projects')}
            onUpdateProject={handleUpdateProject}
            onNotify={notify}
            fullscreenSupported={fullscreenSupported}
            isFullscreen={isFullscreen}
            onToggleFullscreen={toggleFullscreen}
          />
        )}

        {screen === 'patterns' && (
          <PatternsScreen
            patterns={state.patterns}
            onOpenDrawer={() => setDrawerOpen(true)}
            onAddPattern={handleAddPattern}
            onDeletePattern={handleDeletePattern}
          />
        )}

        {screen === 'calendar' && (
          <CalendarScreen
            dailyLogs={state.dailyLogs}
            diaryEntries={state.diaryEntries}
            onOpenDrawer={() => setDrawerOpen(true)}
            onAddDiary={handleAddDiary}
            onDeleteDiary={handleDeleteDiary}
          />
        )}

        {screen === 'yarn' && (
          <YarnScreen
            yarns={state.yarns}
            onOpenDrawer={() => setDrawerOpen(true)}
            onAddYarn={handleAddYarn}
            onUpdateYarnBalls={handleUpdateYarnBalls}
            onDeleteYarn={handleDeleteYarn}
          />
        )}

        {screen === 'settings' && (
          <SettingsScreen
            state={state}
            onOpenDrawer={() => setDrawerOpen(true)}
            onUpdateSettings={handleUpdateSettings}
            onImportState={(next) => setState(next)}
            onResetSample={() => {
              setState(INITIAL_STATE);
              notify('初期サンプルデータに戻しました');
            }}
            onNotify={notify}
          />
        )}

        {/* Drawer Navigation */}
        {drawerOpen && (
          <div className="drawer-backdrop" onClick={() => setDrawerOpen(false)}>
            <nav className="drawer-panel" onClick={(e) => e.stopPropagation()}>
              <div className="drawer-brand">
                <YarnMascotSvg size={38} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 800 }}>あみあみ</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    編み物カウンター＆ノート
                  </div>
                </div>
                <button className="icon-btn" onClick={() => setDrawerOpen(false)}>
                  <X size={18} />
                </button>
              </div>

              <button
                className={`drawer-nav-item ${screen === 'projects' ? 'active' : ''}`}
                onClick={() => navigate('projects')}
              >
                <FolderKanban size={19} /> プロジェクト一覧
              </button>
              <button
                className={`drawer-nav-item ${screen === 'patterns' ? 'active' : ''}`}
                onClick={() => navigate('patterns')}
              >
                <BookOpen size={19} /> 編み図・資料
              </button>
              <button
                className={`drawer-nav-item ${screen === 'calendar' ? 'active' : ''}`}
                onClick={() => navigate('calendar')}
              >
                <Calendar size={19} /> カレンダー・日記
              </button>
              <button
                className={`drawer-nav-item ${screen === 'yarn' ? 'active' : ''}`}
                onClick={() => navigate('yarn')}
              >
                <Palette size={19} /> 毛糸ストック
              </button>

              <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px dashed var(--border-color)' }}>
                {fullscreenSupported && (
                  <button
                    className="drawer-nav-item"
                    onClick={() => {
                      toggleFullscreen();
                      setDrawerOpen(false);
                    }}
                  >
                    {isFullscreen ? <Minimize2 size={19} /> : <Maximize2 size={19} />}
                    {isFullscreen ? '全画面表示を終了' : 'ブラウザ全画面表示'}
                  </button>
                )}
                <button
                  className={`drawer-nav-item ${screen === 'settings' ? 'active' : ''}`}
                  onClick={() => navigate('settings')}
                >
                  <SettingsIcon size={19} /> 設定・バックアップ
                </button>
              </div>
            </nav>
          </div>
        )}

        {/* Toast Notification */}
        {toast && (
          <div className="toast-banner" role="status">
            <span>{toast}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
