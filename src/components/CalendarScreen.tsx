import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Menu, Plus, Trash2, X } from 'lucide-react';
import { DailyProgressLog, DiaryEntry } from '../types';
import { formatDateISO, PASTEL_STYLES, uid } from '../utils/storage';
import { CalendarKnitBanner } from './CraftIcons';

interface CalendarScreenProps {
  dailyLogs: DailyProgressLog[];
  diaryEntries: DiaryEntry[];
  onOpenDrawer: () => void;
  onAddDiary: (entry: DiaryEntry) => void;
  onDeleteDiary: (id: string) => void;
}

const DOW = ['日', '月', '火', '水', '木', '金', '土'];

export const CalendarScreen: React.FC<CalendarScreenProps> = ({
  dailyLogs,
  diaryEntries,
  onOpenDrawer,
  onAddDiary,
  onDeleteDiary,
}) => {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0-indexed
  const [selectedDate, setSelectedDate] = useState(formatDateISO(now));
  const [showAddDiary, setShowAddDiary] = useState(false);
  const [diaryText, setDiaryText] = useState('');

  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
  const firstDayDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthLogs = dailyLogs.filter((l) => l.date.startsWith(monthKey));
  const monthTotalRows = monthLogs.reduce((acc, l) => acc + l.rowsAdded, 0);
  const activeDates = new Set([
    ...monthLogs.map((l) => l.date),
    ...diaryEntries.filter((d) => d.date.startsWith(monthKey)).map((d) => d.date),
  ]);

  const selectedLogs = dailyLogs.filter((l) => l.date === selectedDate);
  const selectedDiaries = diaryEntries.filter((d) => d.date === selectedDate);

  const prevMonth = () => {
    if (month === 0) {
      setYear((y) => y - 1);
      setMonth(11);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setYear((y) => y + 1);
      setMonth(0);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const handleSaveDiary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!diaryText.trim()) return;
    onAddDiary({
      id: uid('diary'),
      date: selectedDate,
      text: diaryText.trim(),
    });
    setDiaryText('');
    setShowAddDiary(false);
  };

  const cells: (number | null)[] = [
    ...Array.from({ length: firstDayDow }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <>
      <header className="top-bar">
        <button className="icon-btn" onClick={onOpenDrawer} aria-label="メニューを開く">
          <Menu size={22} />
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button className="icon-btn" onClick={prevMonth} aria-label="前の月">
            <ChevronLeft size={18} />
          </button>
          <span className="top-bar-title">
            {year}年 {month + 1}月
          </span>
          <button className="icon-btn" onClick={nextMonth} aria-label="次の月">
            <ChevronRight size={18} />
          </button>
        </div>
        <button
          className="icon-btn primary-circle"
          onClick={() => setShowAddDiary(true)}
          aria-label="日記を追加"
        >
          <Plus size={20} />
        </button>
      </header>

      <main className="screen-scroll">
        <CalendarKnitBanner />

        <div className="card" style={{ padding: 12, marginBottom: 12 }}>
          <div className="calendar-grid">
            {DOW.map((d) => (
              <div key={d} className="calendar-dow">
                {d}
              </div>
            ))}
            {cells.map((day, idx) => {
              if (!day) return <div key={`empty_${idx}`} />;
              const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(
                2,
                '0'
              )}`;
              const isSelected = iso === selectedDate;
              const hasActivity = activeDates.has(iso);
              return (
                <button
                  key={iso}
                  className={`calendar-day ${hasActivity ? 'has-log' : ''} ${
                    isSelected ? 'selected' : ''
                  }`}
                  onClick={() => setSelectedDate(iso)}
                >
                  <span>{day}</span>
                  {hasActivity && <span className="calendar-dot" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Monthly Totals Bar */}
        <div
          className="card"
          style={{
            padding: '11px 14px',
            marginBottom: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>
            {month + 1}月の合計
          </span>
          <div style={{ display: 'flex', gap: 10, fontSize: 13, fontWeight: 700 }}>
            <span>{monthTotalRows} 段</span>
            <span style={{ color: 'var(--text-muted)' }}>·</span>
            <span>{activeDates.size} 日</span>
          </div>
        </div>

        {/* Selected Date Feed */}
        <div style={{ marginBottom: 6, fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>
          {selectedDate.replace(/-/g, '/')} のきろく
        </div>

        {selectedLogs.length === 0 && selectedDiaries.length === 0 ? (
          <div
            className="card"
            style={{
              padding: 20,
              textAlign: 'center',
              fontSize: 13,
              color: 'var(--text-muted)',
            }}
          >
            この日の記録はまだありません。右上の「+」から日記を書けます。
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {selectedLogs.map((log) => {
              const st = PASTEL_STYLES[log.partColor];
              return (
                <div
                  key={log.id}
                  className="card"
                  style={{
                    padding: '10px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    <span
                      className="part-chip"
                      style={{
                        background: st.bg,
                        color: st.text,
                        borderColor: st.border,
                      }}
                    >
                      {log.partName}
                    </span>
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {log.projectName}
                    </span>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap' }}>
                    +{log.rowsAdded} 段
                  </span>
                </div>
              );
            })}

            {selectedDiaries.map((entry) => (
              <div
                key={entry.id}
                className="card"
                style={{
                  padding: 12,
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                  {entry.text}
                </p>
                <button
                  onClick={() => onDeleteDiary(entry.id)}
                  style={{ color: 'var(--text-muted)', padding: 4, flexShrink: 0 }}
                  aria-label="日記を削除"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {showAddDiary && (
        <div className="sheet-backdrop" onClick={() => setShowAddDiary(false)}>
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-header">
              <button className="icon-btn" onClick={() => setShowAddDiary(false)}>
                <X size={20} />
              </button>
              <span className="sheet-title">{selectedDate.replace(/-/g, '/')} の日記</span>
              <div style={{ width: 36 }} />
            </div>
            <form className="sheet-body" onSubmit={handleSaveDiary}>
              <div className="form-group">
                <label className="form-label">今日の編み物メモ</label>
                <textarea
                  className="form-textarea"
                  rows={5}
                  placeholder="編んだ感想や気づいたこと、針の号数メモなど..."
                  value={diaryText}
                  onChange={(e) => setDiaryText(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn-primary">
                記録を保存
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
