import React, { useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  Folder,
  Globe,
  Image as ImageIcon,
  Menu,
  Plus,
  Trash2,
  X,
  Youtube,
} from 'lucide-react';
import { PastelColor, PatternCategory, PatternItem, PatternMediaType } from '../types';
import { extractYouTubeEmbedUrl, formatDateISO, PASTEL_STYLES, uid } from '../utils/storage';
import { YarnMascotSvg } from './CraftIcons';

interface PatternsScreenProps {
  patterns: PatternItem[];
  onOpenDrawer: () => void;
  onAddPattern: (item: PatternItem) => void;
  onDeletePattern: (id: string) => void;
}

const FOLDERS: {
  id: 'all' | PatternCategory;
  label: string;
  color: PastelColor;
}[] = [
  { id: 'all', label: 'すべての編み図', color: 'stone' },
  { id: 'sweater', label: 'セーター', color: 'sky' },
  { id: 'hat', label: 'ニット帽', color: 'sage' },
  { id: 'youtube', label: 'YouTube', color: 'lavender' },
  { id: 'accessories', label: '小物', color: 'peach' },
  { id: 'unsorted', label: '未分類', color: 'blush' },
];

export const PatternsScreen: React.FC<PatternsScreenProps> = ({
  patterns,
  onOpenDrawer,
  onAddPattern,
  onDeletePattern,
}) => {
  const [selectedFolder, setSelectedFolder] = useState<'all' | PatternCategory | null>(null);
  const [previewItem, setPreviewItem] = useState<PatternItem | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  // Form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PatternCategory>('sweater');
  const [mediaType, setMediaType] = useState<PatternMediaType>('youtube');
  const [url, setUrl] = useState('');
  const [note, setNote] = useState('');

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUrl(reader.result);
        if (!title) setTitle(file.name.replace(/\.[^.]+$/, ''));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    onAddPattern({
      id: uid('pat'),
      title: title.trim(),
      category,
      mediaType,
      url: url.trim(),
      note: note.trim() || undefined,
      createdAt: formatDateISO(),
    });
    setTitle('');
    setUrl('');
    setNote('');
    setShowAdd(false);
  };

  const filteredPatterns =
    selectedFolder === 'all' || selectedFolder === null
      ? patterns
      : patterns.filter((p) => p.category === selectedFolder);

  const renderMediaIcon = (type: PatternMediaType) => {
    switch (type) {
      case 'image':
        return <ImageIcon size={16} />;
      case 'pdf':
        return <FileText size={16} />;
      case 'youtube':
        return <Youtube size={16} />;
      default:
        return <Globe size={16} />;
    }
  };

  return (
    <>
      <header className="top-bar">
        {selectedFolder ? (
          <button
            className="icon-btn"
            onClick={() => setSelectedFolder(null)}
            aria-label="フォルダ一覧へ戻る"
          >
            <ArrowLeft size={20} />
          </button>
        ) : (
          <button className="icon-btn" onClick={onOpenDrawer} aria-label="メニューを開く">
            <Menu size={22} />
          </button>
        )}
        <div className="top-bar-title">
          {selectedFolder
            ? FOLDERS.find((f) => f.id === selectedFolder)?.label
            : '編み図・資料'}
        </div>
        <button
          className="icon-btn primary-circle"
          onClick={() => setShowAdd(true)}
          aria-label="編み図を追加"
        >
          <Plus size={20} />
        </button>
      </header>

      <main className="screen-scroll">
        {!selectedFolder ? (
          <>
            <div className="two-col-grid" style={{ marginTop: 6 }}>
              {FOLDERS.map((folder) => {
                const count =
                  folder.id === 'all'
                    ? patterns.length
                    : patterns.filter((p) => p.category === folder.id).length;
                const st = PASTEL_STYLES[folder.color];
                return (
                  <button
                    key={folder.id}
                    className="card folder-card"
                    onClick={() => setSelectedFolder(folder.id)}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 11,
                        background: st.bg,
                        color: st.text,
                        border: `1px solid ${st.border}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {folder.id === 'youtube' ? <Youtube size={20} /> : <Folder size={20} />}
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700 }}>{folder.label}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        {count} 件の資料
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div
              className="card"
              style={{
                marginTop: 14,
                padding: 14,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                background: 'var(--bg-subtle)',
                borderStyle: 'dashed',
              }}
            >
              <YarnMascotSvg size={44} />
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                <strong style={{ color: 'var(--text-primary)' }}>画像・PDF・YouTube・Web</strong>
                をまとめて管理。カウンター画面の右上アイコンから編み図を見ながらカウントできます。
              </div>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 6 }}>
            {filteredPatterns.length === 0 ? (
              <div
                className="card"
                style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}
              >
                このフォルダにはまだ資料がありません。右上の「+」から追加できます。
              </div>
            ) : (
              filteredPatterns.map((item) => (
                <div
                  key={item.id}
                  className="card"
                  style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 12 }}
                  onClick={() => setPreviewItem(item)}
                  role="button"
                  tabIndex={0}
                >
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 10,
                      background: 'var(--accent-soft)',
                      color: 'var(--accent)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                      flexShrink: 0,
                    }}
                  >
                    {item.mediaType === 'image' ? (
                      <img
                        src={item.url}
                        alt={item.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      renderMediaIcon(item.mediaType)
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {item.title}
                    </div>
                    {item.note && (
                      <div
                        style={{
                          fontSize: 12,
                          color: 'var(--text-secondary)',
                          marginTop: 2,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.note}
                      </div>
                    )}
                  </div>
                  <button
                    className="icon-btn"
                    style={{ color: 'var(--text-muted)' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm(`「${item.title}」を削除しますか？`)) {
                        onDeletePattern(item.id);
                      }
                    }}
                    aria-label="削除"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* Pattern Preview Modal */}
      {previewItem && (
        <div className="sheet-backdrop" onClick={() => setPreviewItem(null)}>
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-header">
              <button className="icon-btn" onClick={() => setPreviewItem(null)}>
                <X size={20} />
              </button>
              <span className="sheet-title" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {previewItem.title}
              </span>
              {previewItem.mediaType !== 'image' ? (
                <a
                  href={previewItem.url}
                  target="_blank"
                  rel="noreferrer"
                  className="icon-btn"
                  aria-label="外部リンクを開く"
                >
                  <ExternalLink size={18} />
                </a>
              ) : (
                <div style={{ width: 36 }} />
              )}
            </div>
            <div className="sheet-body">
              {previewItem.mediaType === 'image' ? (
                <img
                  src={previewItem.url}
                  alt={previewItem.title}
                  style={{ width: '100%', borderRadius: 12, border: '1px solid var(--border-color)' }}
                />
              ) : previewItem.mediaType === 'youtube' &&
                extractYouTubeEmbedUrl(previewItem.url) ? (
                <div style={{ aspectRatio: '16/9', width: '100%', borderRadius: 12, overflow: 'hidden' }}>
                  <iframe
                    src={extractYouTubeEmbedUrl(previewItem.url) || ''}
                    title={previewItem.title}
                    style={{ width: '100%', height: '100%', border: 'none' }}
                    allowFullScreen
                  />
                </div>
              ) : previewItem.mediaType === 'pdf' ? (
                <iframe
                  src={previewItem.url}
                  title={previewItem.title}
                  style={{ width: '100%', height: 360, borderRadius: 12, border: '1px solid var(--border-color)' }}
                />
              ) : (
                <div className="card" style={{ padding: 16, textAlign: 'center' }}>
                  <p style={{ fontSize: 13, wordBreak: 'break-all', color: 'var(--text-secondary)' }}>
                    {previewItem.url}
                  </p>
                  <a
                    href={previewItem.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary"
                    style={{ display: 'inline-block', textDecoration: 'none', marginTop: 8 }}
                  >
                    ブラウザで開く
                  </a>
                </div>
              )}
              {previewItem.note && (
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 12 }}>
                  {previewItem.note}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Pattern Modal */}
      {showAdd && (
        <div className="sheet-backdrop" onClick={() => setShowAdd(false)}>
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-header">
              <button className="icon-btn" onClick={() => setShowAdd(false)}>
                <X size={20} />
              </button>
              <span className="sheet-title">編み図・資料を追加</span>
              <div style={{ width: 36 }} />
            </div>
            <form className="sheet-body" onSubmit={handleAdd}>
              <div className="form-group">
                <label className="form-label">種類</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                  {(
                    [
                      { id: 'image', label: '画像' },
                      { id: 'youtube', label: 'YouTube' },
                      { id: 'pdf', label: 'PDF' },
                      { id: 'web', label: 'Web' },
                    ] as { id: PatternMediaType; label: string }[]
                  ).map((m) => (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => {
                        setMediaType(m.id);
                        setUrl('');
                      }}
                      style={{
                        padding: '8px 4px',
                        borderRadius: 10,
                        fontSize: 12,
                        fontWeight: 700,
                        background: mediaType === m.id ? 'var(--accent)' : 'var(--bg-subtle)',
                        color:
                          mediaType === m.id ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      }}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">タイトル *</label>
                <input
                  className="form-input"
                  placeholder="例: 縄編みセーターの編み図"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">フォルダ</label>
                <select
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PatternCategory)}
                >
                  <option value="sweater">セーター</option>
                  <option value="hat">ニット帽</option>
                  <option value="youtube">YouTube</option>
                  <option value="accessories">小物</option>
                  <option value="unsorted">未分類</option>
                </select>
              </div>

              {mediaType === 'image' ? (
                <div className="form-group">
                  <label className="form-label">画像ファイルを選択 *</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFile}
                    className="form-input"
                  />
                  {url && (
                    <img
                      src={url}
                      alt="プレビュー"
                      style={{
                        marginTop: 8,
                        maxHeight: 140,
                        borderRadius: 10,
                        border: '1px solid var(--border-color)',
                      }}
                    />
                  )}
                </div>
              ) : (
                <div className="form-group">
                  <label className="form-label">URL *</label>
                  <input
                    className="form-input"
                    type="url"
                    placeholder={
                      mediaType === 'youtube'
                        ? 'https://www.youtube.com/watch?v=...'
                        : 'https://...'
                    }
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">メモ</label>
                <input
                  className="form-input"
                  placeholder="ゲージや参考ポイントなど"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>

              <button type="submit" className="btn-primary">
                登録する
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
