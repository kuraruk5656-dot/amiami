import React from 'react';
import { Download, Menu, Moon, RotateCcw, Sun, Upload, Volume2 } from 'lucide-react';
import { AppSettings, AppState } from '../types';

interface SettingsScreenProps {
  state: AppState;
  onOpenDrawer: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onImportState: (next: AppState) => void;
  onResetSample: () => void;
  onNotify: (msg: string) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  state,
  onOpenDrawer,
  onUpdateSettings,
  onImportState,
  onResetSample,
  onNotify,
}) => {
  const { settings } = state;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `amiami-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('バックアップファイルを保存しました');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState;
        if (Array.isArray(parsed.projects)) {
          onImportState(parsed);
          onNotify('データを復元しました');
        } else {
          onNotify('ファイル形式が正しくありません');
        }
      } catch {
        onNotify('JSONの読み込みに失敗しました');
      }
    };
    reader.readAsText(file);
  };

  return (
    <>
      <header className="top-bar">
        <button className="icon-btn" onClick={onOpenDrawer} aria-label="メニューを開く">
          <Menu size={22} />
        </button>
        <div className="top-bar-title">設定</div>
        <div style={{ width: 36 }} />
      </header>

      <main className="screen-scroll">
        <div className="card" style={{ overflow: 'hidden', marginBottom: 14 }}>
          <div
            style={{
              padding: '14px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid var(--border-color)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {settings.theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
              <div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>ダークモード</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  夜の編み物でも目にやさしい配色
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.theme === 'dark'}
              onChange={(e) =>
                onUpdateSettings({ theme: e.target.checked ? 'dark' : 'light' })
              }
              style={{ width: 22, height: 22, accentColor: 'var(--accent)' }}
            />
          </div>

          <div
            style={{
              padding: '14px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Volume2 size={18} />
              <div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>カウント効果音</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  ボタンをタップしたときに優しい音を鳴らす
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
              style={{ width: 22, height: 22, accentColor: 'var(--accent)' }}
            />
          </div>
        </div>

        <div className="card" style={{ padding: 14, marginBottom: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
            データバックアップ（ブラウザ保存）
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className="btn-secondary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              onClick={handleExport}
            >
              <Download size={15} /> JSON出力
            </button>
            <label
              className="btn-secondary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
              }}
            >
              <Upload size={15} /> JSON復元
              <input
                type="file"
                accept="application/json"
                onChange={handleImport}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </div>

        <div className="card" style={{ padding: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
            iPhone のホーム画面に追加する方法
          </div>
          <p style={{ margin: '0 0 12px', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            Safari でこのページを開き、下部中央の共有ボタン（□に↑）から「ホーム画面に追加」を選ぶと、アプリと同じ全画面表示で使えます。
          </p>
          <button
            className="btn-danger-outline"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            onClick={() => {
              if (window.confirm('すべてのデータを初期サンプルに戻しますか？')) {
                onResetSample();
              }
            }}
          >
            <RotateCcw size={14} /> サンプルデータに初期化
          </button>
        </div>
      </main>
    </>
  );
};
