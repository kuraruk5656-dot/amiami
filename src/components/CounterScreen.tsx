import React, { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  Check,
  ExternalLink,
  Lock,
  Maximize2,
  Minimize2,
  Minus,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import {
  AppSettings,
  PartCounter,
  PastelColor,
  PatternItem,
  Project,
  Reminder,
  ReminderPresetType,
} from '../types';
import {
  extractYouTubeEmbedUrl,
  formatDuration,
  formatRelativeTime,
  PASTEL_STYLES,
  playTapSound,
  triggerHaptic,
  uid,
} from '../utils/storage';
import { ProjectIconSvg, YarnMascotSvg } from './CraftIcons';
import { getProjectProgress } from './ProjectsScreen';

interface CounterScreenProps {
  project: Project;
  patterns: PatternItem[];
  settings: AppSettings;
  onBack: () => void;
  onUpdateProject: (updated: Project, rowDeltaForLog?: { partName: string; partColor: PastelColor; delta: number }) => void;
  onNotify: (msg: string) => void;
  fullscreenSupported?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

const REMINDER_PRESETS: { type: ReminderPresetType; label: string }[] = [
  { type: 'increase', label: '増し目する' },
  { type: 'decrease', label: '減らし目する' },
  { type: 'change_yarn', label: '毛糸を変える' },
  { type: 'change_hook', label: 'かぎ針を変える' },
  { type: 'change_needle', label: '棒針を変える' },
  { type: 'break', label: 'ひとやすみ' },
  { type: 'finish', label: '編み終わり' },
];

const PART_COLORS: PastelColor[] = ['sky', 'peach', 'lavender', 'blush', 'sage', 'stone'];

export const CounterScreen: React.FC<CounterScreenProps> = ({
  project,
  patterns,
  settings,
  onBack,
  onUpdateProject,
  onNotify,
  fullscreenSupported,
  isFullscreen,
  onToggleFullscreen,
}) => {
  const [mode, setMode] = useState<'row' | 'stitch'>('row');
  const [step, setStep] = useState<number>(1);
  const [locked, setLocked] = useState(false);
  const [midTab, setMidTab] = useState<'reminder' | 'memo'>('reminder');
  const [timerRunning, setTimerRunning] = useState(false);
  const [showPatternSplit, setShowPatternSplit] = useState(false);

  // Modals
  const [showAddReminder, setShowAddReminder] = useState(false);
  const [remRow, setRemRow] = useState(10);
  const [remLabel, setRemLabel] = useState('増し目する');
  const [remType, setRemType] = useState<ReminderPresetType>('increase');
  const [remRepeat, setRemRepeat] = useState(false);

  const [showAddPart, setShowAddPart] = useState(false);
  const [newPartName, setNewPartName] = useState('');
  const [newPartTargetRows, setNewPartTargetRows] = useState(60);
  const [newPartTargetStitches, setNewPartTargetStitches] = useState(60);
  const [newPartColor, setNewPartColor] = useState<PastelColor>('lavender');

  const [showEditProject, setShowEditProject] = useState(false);
  const [editName, setEditName] = useState(project.name);
  const [editNeedle, setEditNeedle] = useState(project.needleSize);
  const [editYarn, setEditYarn] = useState(project.yarnNote);

  const activePart: PartCounter =
    project.parts.find((p) => p.id === project.activePartId) || project.parts[0];

  const overallPct = getProjectProgress(project);
  const partRowPct =
    activePart.targetRows > 0
      ? Math.min(100, Math.round((activePart.rows / activePart.targetRows) * 100))
      : 0;
  const partStitchPct =
    activePart.targetStitches > 0
      ? Math.min(100, Math.round((activePart.stitches / activePart.targetStitches) * 100))
      : 0;

  const activePalette = PASTEL_STYLES[activePart.color];
  const linkedPattern = patterns.find((p) => p.id === project.linkedPatternId) || patterns[0];

  // Timer tick
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      onUpdateProject({
        ...project,
        elapsedSeconds: project.elapsedSeconds + 1,
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, project, onUpdateProject]);

  const checkTriggeredReminders = (part: PartCounter, newRows: number): Reminder[] => {
    if (newRows <= 0) return [];
    return part.reminders.filter((r) => {
      if (r.repeat) {
        const interval = r.repeatInterval || r.targetRow;
        return interval > 0 && newRows % interval === 0;
      }
      return newRows === r.targetRow;
    });
  };

  const applyCount = (delta: number) => {
    if (locked) {
      onNotify('ロック中です。鍵アイコンから解除してください。');
      return;
    }

    const from = mode === 'row' ? activePart.rows : activePart.stitches;
    const to = Math.max(0, from + delta);
    if (from === to) return;

    const updatedParts = project.parts.map((p) => {
      if (p.id !== activePart.id) return p;
      return mode === 'row' ? { ...p, rows: to } : { ...p, stitches: to };
    });

    const historyItem = {
      id: uid('hist'),
      partId: activePart.id,
      target: mode,
      from,
      to,
      delta: to - from,
      timestamp: Date.now(),
    };

    const updatedProject: Project = {
      ...project,
      parts: updatedParts,
      history: [historyItem, ...project.history].slice(0, 30),
    };

    if (mode === 'row' && delta > 0) {
      const triggered = checkTriggeredReminders(activePart, to);
      if (triggered.length > 0) {
        if (settings.soundEnabled) playTapSound('milestone');
        if (settings.hapticEnabled) triggerHaptic([20, 40, 20]);
        onNotify(`🔔 ${to}段目: ${triggered.map((t) => t.label).join(' / ')}`);
      } else if (activePart.targetRows > 0 && to === activePart.targetRows) {
        if (settings.soundEnabled) playTapSound('milestone');
        if (settings.hapticEnabled) triggerHaptic([25, 40, 25]);
        onNotify(`🎉 「${activePart.name}」の目標 ${activePart.targetRows}段を達成しました！`);
      } else {
        if (settings.soundEnabled) playTapSound('plus');
        if (settings.hapticEnabled) triggerHaptic(10);
      }
    } else {
      if (settings.soundEnabled) playTapSound(delta > 0 ? 'plus' : 'minus');
      if (settings.hapticEnabled) triggerHaptic(10);
    }

    onUpdateProject(
      updatedProject,
      mode === 'row' && to - from > 0
        ? { partName: activePart.name, partColor: activePart.color, delta: to - from }
        : undefined
    );
  };

  const handleUndo = () => {
    const latest = project.history.find((h) => h.partId === activePart.id);
    if (!latest || locked) return;
    const updatedParts = project.parts.map((p) => {
      if (p.id !== activePart.id) return p;
      return latest.target === 'row' ? { ...p, rows: latest.from } : { ...p, stitches: latest.from };
    });
    onUpdateProject({
      ...project,
      parts: updatedParts,
      history: project.history.filter((h) => h.id !== latest.id),
    });
    onNotify('直前の操作を元に戻しました');
  };

  const handleResetTarget = (target: 'row' | 'stitch') => {
    if (locked) {
      onNotify('ロック中です。鍵アイコンから解除してください。');
      return;
    }
    const from = target === 'row' ? activePart.rows : activePart.stitches;
    if (from === 0) return;

    const updatedParts = project.parts.map((p) => {
      if (p.id !== activePart.id) return p;
      return target === 'row' ? { ...p, rows: 0 } : { ...p, stitches: 0 };
    });

    const historyItem = {
      id: uid('hist'),
      partId: activePart.id,
      target,
      from,
      to: 0,
      delta: -from,
      timestamp: Date.now(),
    };

    if (settings.soundEnabled) playTapSound('minus');
    if (settings.hapticEnabled) triggerHaptic(12);

    onUpdateProject({
      ...project,
      parts: updatedParts,
      history: [historyItem, ...project.history].slice(0, 30),
    });
    onNotify(
      `${target === 'row' ? '段' : '目'}を 0 にリセットしました（元に戻すボタンで復元できます）`
    );
  };

  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault();
    const newRem: Reminder = {
      id: uid('rem'),
      targetRow: Math.max(1, remRow),
      label: remLabel.trim() || 'リマインダー',
      type: remType,
      repeat: remRepeat,
      repeatInterval: remRepeat ? Math.max(1, remRow) : undefined,
    };
    onUpdateProject({
      ...project,
      parts: project.parts.map((p) =>
        p.id === activePart.id ? { ...p, reminders: [...p.reminders, newRem] } : p
      ),
    });
    setShowAddReminder(false);
  };

  const handleDeleteReminder = (remId: string) => {
    onUpdateProject({
      ...project,
      parts: project.parts.map((p) =>
        p.id === activePart.id
          ? { ...p, reminders: p.reminders.filter((r) => r.id !== remId) }
          : p
      ),
    });
  };

  const handleAddPart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartName.trim()) return;
    const part: PartCounter = {
      id: uid('part'),
      name: newPartName.trim(),
      color: newPartColor,
      rows: 0,
      targetRows: Math.max(1, newPartTargetRows),
      stitches: 0,
      targetStitches: Math.max(0, newPartTargetStitches),
      reminders: [],
      memo: '',
    };
    onUpdateProject({
      ...project,
      activePartId: part.id,
      parts: [...project.parts, part],
    });
    setNewPartName('');
    setShowAddPart(false);
  };

  const handleSaveProjectMeta = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProject({
      ...project,
      name: editName.trim() || project.name,
      needleSize: editNeedle.trim(),
      yarnNote: editYarn.trim(),
    });
    setShowEditProject(false);
    onNotify('プロジェクト情報を更新しました');
  };

  const latestPartHistory = project.history.find((h) => h.partId === activePart.id);
  const isPartDone = activePart.targetRows > 0 && activePart.rows >= activePart.targetRows;

  return (
    <div className="counter-layout">
      {/* Header */}
      <header className="top-bar">
        <button className="icon-btn" onClick={onBack} aria-label="プロジェクト一覧へ戻る">
          <X size={22} />
        </button>
        <div className="top-bar-title">
          <ProjectIconSvg type={project.icon} size={18} color={PASTEL_STYLES[project.color].text} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{project.name}</span>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {fullscreenSupported && onToggleFullscreen && (
            <button
              className="icon-btn"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? '全画面を終了' : '全画面表示'}
              title={isFullscreen ? '全画面を終了' : '全画面表示'}
            >
              {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </button>
          )}
          <button
            className={`icon-btn ${showPatternSplit ? 'active-toggle' : ''}`}
            onClick={() => setShowPatternSplit((v) => !v)}
            aria-label="編み図を同時表示"
            title="編み図を同時表示"
          >
            <BookOpen size={19} />
          </button>
          <button
            className="icon-btn"
            onClick={() => {
              setEditName(project.name);
              setEditNeedle(project.needleSize);
              setEditYarn(project.yarnNote);
              setShowEditProject(true);
            }}
            aria-label="プロジェクトを編集"
          >
            <Pencil size={18} />
          </button>
        </div>
      </header>

      {/* Overall progress */}
      <div className="counter-top-meta">
        <div className="progress-row">
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${overallPct}%`,
                background: PASTEL_STYLES[project.color].bar,
              }}
            />
          </div>
          <span className="progress-pct">{overallPct}%</span>
        </div>
      </div>

      {/* Horizontal Part Tabs */}
      <div className="part-tabs-scroll">
        {project.parts.map((part) => {
          const st = PASTEL_STYLES[part.color];
          const isActive = part.id === activePart.id;
          return (
            <button
              key={part.id}
              className={`part-tab-pill ${isActive ? 'active' : ''}`}
              style={{
                background: st.bg,
                color: st.text,
                borderColor: st.border,
              }}
              onClick={() => onUpdateProject({ ...project, activePartId: part.id })}
            >
              {part.name}
            </button>
          );
        })}
        <button className="part-tab-add" onClick={() => setShowAddPart(true)}>
          <Plus size={14} /> パーツ
        </button>
      </div>

      {/* Scrollable Middle Area */}
      <div className="counter-middle-scroll">
        {/* Optional Split-View Pattern Panel */}
        {showPatternSplit && (
          <div className="card split-pattern-card">
            <div className="split-pattern-bar">
              <select
                className="form-select"
                style={{ padding: '6px 10px', fontSize: 13 }}
                value={linkedPattern?.id || ''}
                onChange={(e) =>
                  onUpdateProject({ ...project, linkedPatternId: e.target.value })
                }
              >
                {patterns.length === 0 && <option value="">編み図が未登録です</option>}
                {patterns.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
              {linkedPattern && linkedPattern.mediaType !== 'image' && (
                <a
                  href={linkedPattern.url}
                  target="_blank"
                  rel="noreferrer"
                  className="icon-btn subtle-circle"
                  title="外部で開く"
                >
                  <ExternalLink size={15} />
                </a>
              )}
            </div>

            {linkedPattern ? (
              <div className="split-pattern-frame">
                {linkedPattern.mediaType === 'image' ? (
                  <img src={linkedPattern.url} alt={linkedPattern.title} />
                ) : linkedPattern.mediaType === 'youtube' &&
                  extractYouTubeEmbedUrl(linkedPattern.url) ? (
                  <iframe
                    src={extractYouTubeEmbedUrl(linkedPattern.url) || ''}
                    title={linkedPattern.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : linkedPattern.mediaType === 'pdf' ? (
                  <iframe src={linkedPattern.url} title={linkedPattern.title} />
                ) : (
                  <div style={{ textAlign: 'center', padding: 16 }}>
                    <p style={{ margin: '0 0 8px', fontSize: 13, fontWeight: 600 }}>
                      {linkedPattern.title}
                    </p>
                    {linkedPattern.note && (
                      <p style={{ margin: '0 0 10px', fontSize: 12, color: 'var(--text-secondary)' }}>
                        {linkedPattern.note}
                      </p>
                    )}
                    <a
                      href={linkedPattern.url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, textDecoration: 'none' }}
                    >
                      <ExternalLink size={14} /> ページを開く
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: 16, fontSize: 12, color: 'var(--text-muted)' }}>
                メニューの「編み図」から画像やYouTube・PDFを登録すると、ここに同時表示できます。
              </div>
            )}
          </div>
        )}

        {/* Main Counter Card */}
        <div className="card main-counter-card">
          <div className="counter-split-grid">
            <div
              className={`counter-side ${mode === 'row' ? 'active-target' : ''}`}
              onClick={() => setMode('row')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setMode('row');
              }}
            >
              <button
                type="button"
                className="counter-reset-btn"
                disabled={locked || activePart.rows === 0}
                onClick={(e) => {
                  e.stopPropagation();
                  handleResetTarget('row');
                }}
                aria-label="段数をリセット"
                title="段数を0にリセット（Undoで復元可能）"
              >
                <RotateCcw size={12} />
              </button>
              <div className="counter-num-wrap">
                <span className="counter-num">{activePart.rows}</span>
                <span className="counter-unit">段</span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${partRowPct}%`, background: activePalette.bar }}
                />
              </div>
              <div className="counter-sub-label">
                目標 {activePart.targetRows} 段 ({partRowPct}%)
              </div>
            </div>

            <div className="counter-divider" />

            <div
              className={`counter-side ${mode === 'stitch' ? 'active-target' : ''}`}
              onClick={() => setMode('stitch')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setMode('stitch');
              }}
            >
              <button
                type="button"
                className="counter-reset-btn"
                disabled={locked || activePart.stitches === 0}
                onClick={(e) => {
                  e.stopPropagation();
                  handleResetTarget('stitch');
                }}
                aria-label="目数をリセット"
                title="目数を0にリセット（Undoで復元可能）"
              >
                <RotateCcw size={12} />
              </button>
              <div className="counter-num-wrap">
                <span className="counter-num">{activePart.stitches}</span>
                <span className="counter-unit">目</span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${partStitchPct}%`, background: activePalette.bar }}
                />
              </div>
              <div className="counter-sub-label">
                {activePart.targetStitches > 0
                  ? `目標 ${activePart.targetStitches} 目 (${partStitchPct}%)`
                  : '目数メモ'}
              </div>
            </div>
          </div>

          <div className="counter-summary-line">
            {activePart.name} の進捗: <strong>{partRowPct}%</strong> ({activePart.rows}段 /{' '}
            {activePart.targetRows}段)
          </div>
        </div>

        {/* Celebration Card when Target Reached */}
        {isPartDone && (
          <div className="celebration-card">
            <YarnMascotSvg size={44} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--pastel-peach-text)' }}>
                目標段数を達成しました！お疲れさまです！
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                「{activePart.name}」が完了ラインに到達しました。
              </div>
            </div>
          </div>
        )}

        {/* Reminder / Memo Section */}
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 8,
            }}
          >
            <div className="section-pill-tabs">
              <button
                className={`section-pill-tab ${midTab === 'reminder' ? 'active' : ''}`}
                onClick={() => setMidTab('reminder')}
              >
                リマインダー ({activePart.reminders.length})
              </button>
              <button
                className={`section-pill-tab ${midTab === 'memo' ? 'active' : ''}`}
                onClick={() => setMidTab('memo')}
              >
                メモ
              </button>
            </div>
            {midTab === 'reminder' && (
              <button
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: 'var(--accent)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                }}
                onClick={() => {
                  setRemRow(Math.max(1, activePart.rows + 5));
                  setShowAddReminder(true);
                }}
              >
                <Plus size={14} /> 追加
              </button>
            )}
          </div>

          {midTab === 'reminder' ? (
            <div className="card">
              {activePart.reminders.length === 0 ? (
                <div
                  style={{
                    padding: '18px 14px',
                    textAlign: 'center',
                    fontSize: 13,
                    color: 'var(--text-muted)',
                  }}
                >
                  指定した段数でお知らせするリマインダーを追加できます。
                </div>
              ) : (
                activePart.reminders.map((rem) => {
                  const isHit =
                    activePart.rows > 0 &&
                    (rem.repeat
                      ? activePart.rows % (rem.repeatInterval || rem.targetRow) === 0
                      : activePart.rows === rem.targetRow);
                  return (
                    <div key={rem.id} className={`reminder-row ${isHit ? 'triggered' : ''}`}>
                      <Bell
                        size={15}
                        color={isHit ? 'var(--pastel-peach-text)' : 'var(--accent)'}
                      />
                      <span className="reminder-row-badge">
                        {rem.repeat ? `${rem.targetRow}段ごと` : `${rem.targetRow}段目`}
                      </span>
                      <span style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{rem.label}</span>
                      <button
                        onClick={() => handleDeleteReminder(rem.id)}
                        style={{ color: 'var(--text-muted)', padding: 4 }}
                        aria-label="リマインダーを削除"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <div className="card">
              <div
                style={{
                  padding: '8px 12px',
                  borderBottom: '1px dashed var(--border-color)',
                  fontSize: 12,
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <span>針: {project.needleSize || '未設定'}</span>
                {project.yarnNote && <span>糸: {project.yarnNote}</span>}
              </div>
              <textarea
                className="memo-textarea"
                placeholder="編み方のコツ、ゲージ、引き揃えメモなどを自由に記入..."
                value={activePart.memo}
                onChange={(e) => {
                  const memo = e.target.value;
                  onUpdateProject({
                    ...project,
                    parts: project.parts.map((p) =>
                      p.id === activePart.id ? { ...p, memo } : p
                    ),
                  });
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Thumb-Optimized Bottom Counter Dock */}
      <div className="counter-dock">
        <div className="utility-strip">
          <button
            className="timer-pill"
            onClick={() => setTimerRunning((r) => !r)}
            aria-label="タイマー開始/一時停止"
          >
            {timerRunning ? <Pause size={12} /> : <Play size={12} />}
            <span>{formatDuration(project.elapsedSeconds)}</span>
          </button>

          <div className="history-snippet">
            {latestPartHistory
              ? `${latestPartHistory.from} → ${latestPartHistory.to} (${
                  latestPartHistory.delta > 0 ? '+' : ''
                }${latestPartHistory.delta}) · ${formatRelativeTime(latestPartHistory.timestamp)}`
              : 'ボタンをタップしてカウント'}
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className="icon-btn subtle-circle"
              style={{ width: 30, height: 30 }}
              onClick={handleUndo}
              disabled={!latestPartHistory || locked}
              aria-label="1手戻す"
              title="1手戻す"
            >
              <RotateCcw size={14} />
            </button>
            <button
              className={`icon-btn ${locked ? 'active-toggle' : 'subtle-circle'}`}
              style={{ width: 30, height: 30 }}
              onClick={() => {
                setLocked((l) => !l);
                onNotify(locked ? 'ロックを解除しました' : '誤操作防止ロックをONにしました');
              }}
              aria-label="誤操作防止ロック"
              title="誤操作防止ロック"
            >
              {locked ? <Lock size={14} /> : <Unlock size={14} />}
            </button>
          </div>
        </div>

        <div className="dock-controls-top">
          <div className="mode-toggle-group">
            <button
              className={`mode-toggle-btn ${mode === 'row' ? 'active' : ''}`}
              onClick={() => setMode('row')}
            >
              段
            </button>
            <button
              className={`mode-toggle-btn ${mode === 'stitch' ? 'active' : ''}`}
              onClick={() => setMode('stitch')}
            >
              目
            </button>
          </div>

          <div className="step-pills">
            {[1, 3, 5, 10].map((val) => (
              <button
                key={val}
                className={`step-pill ${step === val ? 'active' : ''}`}
                onClick={() => setStep(val)}
              >
                +{val}
              </button>
            ))}
          </div>
        </div>

        <div className="dock-action-row">
          <button
            className="btn-counter-minus"
            disabled={locked}
            onClick={() => applyCount(-step)}
            aria-label={`${step}減らす`}
          >
            <Minus size={26} />
          </button>
          <button
            className="btn-counter-plus"
            disabled={locked}
            onClick={() => applyCount(step)}
            aria-label={`${step}増やす`}
          >
            <Plus size={28} />
            <span style={{ fontSize: 15 }}>
              {mode === 'row' ? '段' : '目'} {step > 1 ? `+${step}` : ''}
            </span>
          </button>
        </div>
      </div>

      {/* Add Reminder Modal */}
      {showAddReminder && (
        <div className="sheet-backdrop" onClick={() => setShowAddReminder(false)}>
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-header">
              <button className="icon-btn" onClick={() => setShowAddReminder(false)}>
                <X size={20} />
              </button>
              <span className="sheet-title">リマインダーを追加</span>
              <div style={{ width: 36 }} />
            </div>
            <form className="sheet-body" onSubmit={handleAddReminder}>
              <div className="form-group">
                <label className="form-label">お知らせする段数</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setRemRow((r) => Math.max(1, r - 1))}
                  >
                    -1
                  </button>
                  <input
                    className="form-input"
                    type="number"
                    min={1}
                    value={remRow}
                    onChange={(e) => setRemRow(Math.max(1, Number(e.target.value)))}
                    style={{ textAlign: 'center', fontWeight: 700 }}
                  />
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setRemRow((r) => r + 1)}
                  >
                    +1
                  </button>
                </div>
              </div>

              <div
                className="form-group"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
              >
                <label className="form-label" style={{ margin: 0 }}>
                  この段数ごとに繰り返す（例: 6段ごと）
                </label>
                <input
                  type="checkbox"
                  checked={remRepeat}
                  onChange={(e) => setRemRepeat(e.target.checked)}
                  style={{ width: 20, height: 20, accentColor: 'var(--accent)' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label">内容（プリセットから選択可）</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                  {REMINDER_PRESETS.map((preset) => (
                    <button
                      type="button"
                      key={preset.type}
                      onClick={() => {
                        setRemType(preset.type);
                        setRemLabel(preset.label);
                      }}
                      style={{
                        padding: '6px 10px',
                        borderRadius: 999,
                        fontSize: 12,
                        fontWeight: 600,
                        background:
                          remLabel === preset.label ? 'var(--accent)' : 'var(--bg-subtle)',
                        color:
                          remLabel === preset.label
                            ? 'var(--accent-contrast)'
                            : 'var(--text-secondary)',
                      }}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <input
                  className="form-input"
                  value={remLabel}
                  onChange={(e) => setRemLabel(e.target.value)}
                  placeholder="リマインダー内容"
                />
              </div>

              <button type="submit" className="btn-primary">
                追加する
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Part Modal */}
      {showAddPart && (
        <div className="sheet-backdrop" onClick={() => setShowAddPart(false)}>
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-header">
              <button className="icon-btn" onClick={() => setShowAddPart(false)}>
                <X size={20} />
              </button>
              <span className="sheet-title">パーツを追加</span>
              <div style={{ width: 36 }} />
            </div>
            <form className="sheet-body" onSubmit={handleAddPart}>
              <div className="form-group">
                <label className="form-label">パーツ名 *</label>
                <input
                  className="form-input"
                  placeholder="例: 襟ぐり、ポケット"
                  value={newPartName}
                  onChange={(e) => setNewPartName(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="form-group">
                  <label className="form-label">目標段数</label>
                  <input
                    className="form-input"
                    type="number"
                    min={1}
                    value={newPartTargetRows}
                    onChange={(e) => setNewPartTargetRows(Number(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">目標目数</label>
                  <input
                    className="form-input"
                    type="number"
                    min={0}
                    value={newPartTargetStitches}
                    onChange={(e) => setNewPartTargetStitches(Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">チップカラー</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {PART_COLORS.map((c) => {
                    const st = PASTEL_STYLES[c];
                    return (
                      <button
                        type="button"
                        key={c}
                        onClick={() => setNewPartColor(c)}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          background: st.bg,
                          border:
                            newPartColor === c
                              ? '2.5px solid var(--accent)'
                              : `1.5px solid ${st.border}`,
                        }}
                      />
                    );
                  })}
                </div>
              </div>
              <button type="submit" className="btn-primary">
                パーツを追加
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Project Modal */}
      {showEditProject && (
        <div className="sheet-backdrop" onClick={() => setShowEditProject(false)}>
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-header">
              <button className="icon-btn" onClick={() => setShowEditProject(false)}>
                <X size={20} />
              </button>
              <span className="sheet-title">プロジェクト設定</span>
              <div style={{ width: 36 }} />
            </div>
            <form className="sheet-body" onSubmit={handleSaveProjectMeta}>
              <div className="form-group">
                <label className="form-label">作品名</label>
                <input
                  className="form-input"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">使用する針</label>
                <input
                  className="form-input"
                  value={editNeedle}
                  onChange={(e) => setEditNeedle(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">使用する毛糸</label>
                <input
                  className="form-input"
                  value={editYarn}
                  onChange={(e) => setEditYarn(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary">
                <Check size={16} style={{ verticalAlign: -3, marginRight: 4 }} />
                保存する
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
