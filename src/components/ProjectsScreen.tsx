import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Maximize2,
  Menu,
  Minimize2,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  DailyProgressLog,
  DiaryEntry,
  PastelColor,
  Project,
  ProjectIconType,
} from '../types';
import { formatDateISO, formatDisplayDate, PASTEL_STYLES, uid } from '../utils/storage';
import { ProjectIconSvg } from './CraftIcons';

interface ProjectsScreenProps {
  projects: Project[];
  dailyLogs: DailyProgressLog[];
  diaryEntries: DiaryEntry[];
  onOpenDrawer: () => void;
  onSelectProject: (projectId: string) => void;
  onAddProject: (project: Project) => void;
  onToggleComplete: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onOpenCalendar: () => void;
  fullscreenSupported?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

const ICON_OPTIONS: { type: ProjectIconType; label: string }[] = [
  { type: 'sweater', label: 'セーター' },
  { type: 'socks', label: 'くつ下' },
  { type: 'hat', label: 'ニット帽' },
  { type: 'cardigan', label: 'カーデ' },
  { type: 'gloves', label: 'ミトン' },
  { type: 'scarf', label: 'マフラー' },
  { type: 'bag', label: 'バッグ' },
  { type: 'yarn', label: 'その他' },
];

const COLOR_OPTIONS: PastelColor[] = ['sage', 'sky', 'peach', 'lavender', 'blush', 'stone'];

export function getProjectProgress(project: Project): number {
  const totalTarget = project.parts.reduce((acc, p) => acc + Math.max(0, p.targetRows), 0);
  if (totalTarget <= 0) return 0;
  const totalCurrent = project.parts.reduce(
    (acc, p) => acc + Math.min(p.rows, p.targetRows || p.rows),
    0
  );
  return Math.min(100, Math.round((totalCurrent / totalTarget) * 100));
}

export const ProjectsScreen: React.FC<ProjectsScreenProps> = ({
  projects,
  dailyLogs,
  diaryEntries,
  onOpenDrawer,
  onSelectProject,
  onAddProject,
  onToggleComplete,
  onDeleteProject,
  onOpenCalendar,
  fullscreenSupported,
  isFullscreen,
  onToggleFullscreen,
}) => {
  const [tab, setTab] = useState<'in_progress' | 'completed'>('in_progress');
  const [showCreate, setShowCreate] = useState(false);

  // Create form state
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<ProjectIconType>('sweater');
  const [color, setColor] = useState<PastelColor>('sage');
  const [needleSize, setNeedleSize] = useState('');
  const [yarnNote, setYarnNote] = useState('');
  const [partDrafts, setPartDrafts] = useState<
    { name: string; targetRows: number; targetStitches: number; color: PastelColor }[]
  >([{ name: '本体', targetRows: 60, targetStitches: 80, color: 'sky' }]);

  const filtered = projects.filter((p) => p.status === tab);

  // Weekly summary calculation (last 7 days)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  const cutoffIso = formatDateISO(sevenDaysAgo);
  const weekLogs = dailyLogs.filter((l) => l.date >= cutoffIso);
  const weekRows = weekLogs.reduce((acc, l) => acc + l.rowsAdded, 0);
  const weekDays = new Set(weekLogs.map((l) => l.date)).size;
  const latestDiary = [...diaryEntries].sort((a, b) => b.date.localeCompare(a.date))[0];

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const parts = partDrafts
      .filter((d) => d.name.trim())
      .map((d) => ({
        id: uid('part'),
        name: d.name.trim(),
        color: d.color,
        rows: 0,
        targetRows: Math.max(1, Number(d.targetRows) || 50),
        stitches: 0,
        targetStitches: Math.max(0, Number(d.targetStitches) || 0),
        reminders: [],
        memo: '',
      }));

    if (parts.length === 0) {
      parts.push({
        id: uid('part'),
        name: '本体',
        color: 'sky',
        rows: 0,
        targetRows: 60,
        stitches: 0,
        targetStitches: 60,
        reminders: [],
        memo: '',
      });
    }

    const newProject: Project = {
      id: uid('proj'),
      name: name.trim(),
      icon,
      color,
      status: 'in_progress',
      startDate: formatDateISO(),
      needleSize: needleSize.trim() || '未設定',
      yarnNote: yarnNote.trim() || '',
      elapsedSeconds: 0,
      activePartId: parts[0].id,
      parts,
      history: [],
    };
    onAddProject(newProject);
    setShowCreate(false);
    setName('');
    setNeedleSize('');
    setYarnNote('');
    setPartDrafts([{ name: '本体', targetRows: 60, targetStitches: 80, color: 'sky' }]);
    onSelectProject(newProject.id);
  };

  return (
    <>
      <header className="top-bar">
        <button className="icon-btn" onClick={onOpenDrawer} aria-label="メニューを開く">
          <Menu size={22} />
        </button>
        <div className="top-bar-title">プロジェクト一覧</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {fullscreenSupported && onToggleFullscreen && (
            <button
              className="icon-btn subtle-circle"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? '全画面を終了' : '全画面表示'}
              title={isFullscreen ? '全画面を終了' : '全画面表示'}
            >
              {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
            </button>
          )}
          <button
            className="icon-btn primary-circle"
            onClick={() => setShowCreate(true)}
            aria-label="新しいプロジェクトを作成"
          >
            <Plus size={20} />
          </button>
        </div>
      </header>

      <div className="underline-tabs">
        <button
          className={`underline-tab ${tab === 'in_progress' ? 'active' : ''}`}
          onClick={() => setTab('in_progress')}
        >
          進行中 ({projects.filter((p) => p.status === 'in_progress').length})
        </button>
        <button
          className={`underline-tab ${tab === 'completed' ? 'active' : ''}`}
          onClick={() => setTab('completed')}
        >
          完成済み ({projects.filter((p) => p.status === 'completed').length})
        </button>
      </div>

      <main className="screen-scroll">
        {filtered.length === 0 ? (
          <div
            className="card"
            style={{
              padding: '36px 20px',
              textAlign: 'center',
              marginTop: 12,
              color: 'var(--text-secondary)',
            }}
          >
            <p style={{ margin: '0 0 12px', fontSize: 14 }}>
              {tab === 'in_progress'
                ? '進行中のプロジェクトがありません。'
                : '完成済みのプロジェクトはまだありません。'}
            </p>
            {tab === 'in_progress' && (
              <button
                className="btn-primary"
                style={{ maxWidth: 220, margin: '0 auto' }}
                onClick={() => setShowCreate(true)}
              >
                + 作品を追加する
              </button>
            )}
          </div>
        ) : (
          filtered.map((project) => {
            const pct = getProjectProgress(project);
            const palette = PASTEL_STYLES[project.color];
            return (
              <div
                key={project.id}
                className="card project-card"
                onClick={() => onSelectProject(project.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onSelectProject(project.id);
                }}
              >
                <div className="project-card-header">
                  <div
                    className="project-icon-box"
                    style={{
                      background: palette.bg,
                      color: palette.text,
                      borderColor: palette.border,
                    }}
                  >
                    <ProjectIconSvg type={project.icon} size={22} />
                  </div>
                  <div className="project-title-col">
                    <h3 className="project-name">{project.name}</h3>
                    <div className="progress-row">
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{ width: `${pct}%`, background: palette.bar }}
                        />
                      </div>
                      <span className="progress-pct">{pct}%</span>
                    </div>
                  </div>
                </div>

                <div className="part-chips-wrap">
                  {project.parts.map((part) => {
                    const pStyle = PASTEL_STYLES[part.color];
                    return (
                      <span
                        key={part.id}
                        className="part-chip"
                        style={{
                          background: pStyle.bg,
                          color: pStyle.text,
                          borderColor: pStyle.border,
                        }}
                      >
                        <span>{part.name}</span>
                        <span className="part-chip-stat">
                          {part.rows}段{part.stitches > 0 ? ` ${part.stitches}目` : ''}
                        </span>
                      </span>
                    );
                  })}
                </div>

                <div className="project-card-footer">
                  <span>
                    {project.status === 'completed' && project.completedDate
                      ? `完成日: ${formatDisplayDate(project.completedDate)}`
                      : `開始日: ${formatDisplayDate(project.startDate)}`}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                      className="icon-btn"
                      style={{ width: 30, height: 30, color: 'var(--text-muted)' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`「${project.name}」を削除しますか？`)) {
                          onDeleteProject(project.id);
                        }
                      }}
                      aria-label="プロジェクトを削除"
                    >
                      <Trash2 size={15} />
                    </button>
                    <button
                      className="icon-btn"
                      style={{
                        width: 30,
                        height: 30,
                        color:
                          project.status === 'completed'
                            ? 'var(--success)'
                            : 'var(--text-muted)',
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleComplete(project.id);
                      }}
                      aria-label="完了状態を切り替え"
                    >
                      {project.status === 'completed' ? (
                        <CheckCircle2 size={18} />
                      ) : (
                        <Circle size={18} />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </main>

      {/* Pinned Weekly Note Banner */}
      <button className="weekly-banner" onClick={onOpenCalendar}>
        <div className="weekly-banner-head">
          <span className="weekly-banner-label">
            <Sparkles size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
            今週のきろく
          </span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>カレンダーを見る →</span>
        </div>
        <p className="weekly-banner-text">
          {latestDiary
            ? latestDiary.text
            : '日々の編み物メモや段数の記録をカレンダーで振り返れます。'}
        </p>
        <div className="pill-badges">
          <span className="pill-badge">{weekRows} 段</span>
          <span className="pill-badge">{weekDays} 日間</span>
          {projects[0] && <span className="pill-badge">{projects[0].name}</span>}
        </div>
      </button>

      {/* Create Project Sheet */}
      {showCreate && (
        <div className="sheet-backdrop" onClick={() => setShowCreate(false)}>
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-header">
              <button className="icon-btn" onClick={() => setShowCreate(false)}>
                <X size={20} />
              </button>
              <span className="sheet-title">新しいプロジェクト</span>
              <div style={{ width: 36 }} />
            </div>
            <form className="sheet-body" onSubmit={handleCreateSubmit}>
              <div className="form-group">
                <label className="form-label">作品名 *</label>
                <input
                  className="form-input"
                  placeholder="例: 春色コットンカーディガン"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">アイコン</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                  {ICON_OPTIONS.map((opt) => (
                    <button
                      type="button"
                      key={opt.type}
                      onClick={() => setIcon(opt.type)}
                      style={{
                        padding: '8px 4px',
                        borderRadius: 10,
                        border:
                          icon === opt.type
                            ? '2px solid var(--accent)'
                            : '1px solid var(--border-color)',
                        background:
                          icon === opt.type ? 'var(--accent-soft)' : 'var(--bg-surface)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    >
                      <ProjectIconSvg type={opt.type} size={18} />
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">テーマカラー</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {COLOR_OPTIONS.map((c) => {
                    const st = PASTEL_STYLES[c];
                    return (
                      <button
                        type="button"
                        key={c}
                        onClick={() => setColor(c)}
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          background: st.bg,
                          border:
                            color === c
                              ? '2.5px solid var(--accent)'
                              : `1.5px solid ${st.border}`,
                        }}
                        aria-label={st.label}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="form-group">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 6,
                  }}
                >
                  <label className="form-label" style={{ margin: 0 }}>
                    パーツ（カウンター）
                  </label>
                  <button
                    type="button"
                    style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)' }}
                    onClick={() =>
                      setPartDrafts((prev) => [
                        ...prev,
                        {
                          name: `パーツ ${prev.length + 1}`,
                          targetRows: 50,
                          targetStitches: 60,
                          color: COLOR_OPTIONS[prev.length % COLOR_OPTIONS.length],
                        },
                      ])
                    }
                  >
                    + パーツ追加
                  </button>
                </div>
                {partDrafts.map((draft, idx) => (
                  <div
                    key={idx}
                    className="card"
                    style={{
                      padding: 10,
                      marginBottom: 8,
                      display: 'grid',
                      gridTemplateColumns: '1fr 68px 68px 28px',
                      gap: 6,
                      alignItems: 'center',
                    }}
                  >
                    <input
                      className="form-input"
                      style={{ padding: '7px 8px', fontSize: 13 }}
                      value={draft.name}
                      placeholder="パーツ名"
                      onChange={(e) => {
                        const val = e.target.value;
                        setPartDrafts((prev) =>
                          prev.map((d, i) => (i === idx ? { ...d, name: val } : d))
                        );
                      }}
                    />
                    <input
                      className="form-input"
                      style={{ padding: '7px 6px', fontSize: 13 }}
                      type="number"
                      min={1}
                      value={draft.targetRows}
                      title="目標段数"
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setPartDrafts((prev) =>
                          prev.map((d, i) => (i === idx ? { ...d, targetRows: val } : d))
                        );
                      }}
                    />
                    <input
                      className="form-input"
                      style={{ padding: '7px 6px', fontSize: 13 }}
                      type="number"
                      min={0}
                      value={draft.targetStitches}
                      title="目標目数"
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setPartDrafts((prev) =>
                          prev.map((d, i) => (i === idx ? { ...d, targetStitches: val } : d))
                        );
                      }}
                    />
                    <button
                      type="button"
                      disabled={partDrafts.length <= 1}
                      onClick={() =>
                        setPartDrafts((prev) => prev.filter((_, i) => i !== idx))
                      }
                      style={{
                        color: 'var(--text-muted)',
                        opacity: partDrafts.length <= 1 ? 0.3 : 1,
                      }}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  左から：パーツ名 / 目標段数 / 目標目数
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">使用する針の号数</label>
                <input
                  className="form-input"
                  placeholder="例: かぎ針 5/0号、棒針 8号"
                  value={needleSize}
                  onChange={(e) => setNeedleSize(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">使用する毛糸メモ</label>
                <input
                  className="form-input"
                  placeholder="例: メリノウール並太 クリーム 5玉"
                  value={yarnNote}
                  onChange={(e) => setYarnNote(e.target.value)}
                />
              </div>

              <button type="submit" className="btn-primary">
                プロジェクトを作成
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
