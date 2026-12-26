import React, { useState } from 'react';
import { Menu, Minus, Plus, Search, Trash2, X } from 'lucide-react';
import { YarnItem } from '../types';
import { uid } from '../utils/storage';

interface YarnScreenProps {
  yarns: YarnItem[];
  onOpenDrawer: () => void;
  onAddYarn: (yarn: YarnItem) => void;
  onUpdateYarnBalls: (id: string, delta: number) => void;
  onDeleteYarn: (id: string) => void;
}

const COLOR_FILTERS: { id: 'all' | YarnItem['colorGroup']; hex: string; label: string }[] = [
  { id: 'all', hex: 'conic-gradient(#D99B78, #88A98B, #7FA9C9, #D88F98, #D99B78)', label: 'すべて' },
  { id: 'neutral', hex: '#DDD2C4', label: 'ベージュ・白系' },
  { id: 'warm', hex: '#C9896B', label: '暖色系' },
  { id: 'pink', hex: '#E6A4A1', label: 'ピンク系' },
  { id: 'green', hex: '#6F8F76', label: 'グリーン系' },
  { id: 'cool', hex: '#7D99B3', label: 'ブルー・紫系' },
];

export const YarnScreen: React.FC<YarnScreenProps> = ({
  yarns,
  onOpenDrawer,
  onAddYarn,
  onUpdateYarnBalls,
  onDeleteYarn,
}) => {
  const [query, setQuery] = useState('');
  const [colorFilter, setColorFilter] = useState<'all' | YarnItem['colorGroup']>('all');
  const [showAdd, setShowAdd] = useState(false);

  // Add form
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [colorHex, setColorHex] = useState('#C9896B');
  const [colorGroup, setColorGroup] = useState<YarnItem['colorGroup']>('warm');
  const [balls, setBalls] = useState(3);
  const [weight, setWeight] = useState('並太 / 40g');
  const [note, setNote] = useState('');

  const filtered = yarns.filter((y) => {
    const matchColor = colorFilter === 'all' || y.colorGroup === colorFilter;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      y.name.toLowerCase().includes(q) ||
      y.brand.toLowerCase().includes(q) ||
      y.note.toLowerCase().includes(q);
    return matchColor && matchQuery;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddYarn({
      id: uid('yarn'),
      name: name.trim(),
      brand: brand.trim() || 'メーカー未設定',
      colorHex,
      colorGroup,
      balls: Math.max(0, balls),
      weight: weight.trim(),
      note: note.trim(),
    });
    setName('');
    setBrand('');
    setNote('');
    setShowAdd(false);
  };

  return (
    <>
      <header className="top-bar">
        <button className="icon-btn" onClick={onOpenDrawer} aria-label="メニューを開く">
          <Menu size={22} />
        </button>
        <div className="top-bar-title">毛糸ストック</div>
        <button
          className="icon-btn primary-circle"
          onClick={() => setShowAdd(true)}
          aria-label="毛糸を追加"
        >
          <Plus size={20} />
        </button>
      </header>

      <main className="screen-scroll">
        {/* Search bar */}
        <div
          className="card"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 12px',
            marginBottom: 10,
          }}
        >
          <Search size={16} color="var(--text-muted)" />
          <input
            style={{
              border: 'none',
              background: 'transparent',
              flex: 1,
              fontSize: 14,
              outline: 'none',
            }}
            placeholder="手持ちの毛糸を検索..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {/* Color Filter Dots */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 14, padding: '2px 4px' }}>
          {COLOR_FILTERS.map((cf) => (
            <button
              key={cf.id}
              onClick={() => setColorFilter(cf.id)}
              title={cf.label}
              aria-label={cf.label}
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: cf.hex,
                border:
                  colorFilter === cf.id
                    ? '2.5px solid var(--accent)'
                    : '1.5px solid var(--border-strong)',
                boxShadow: colorFilter === cf.id ? '0 0 0 2px var(--bg-canvas)' : 'none',
              }}
            />
          ))}
        </div>

        {/* 2-Column Yarn Swatch Grid */}
        <div className="two-col-grid">
          {filtered.map((yarn) => (
            <div
              key={yarn.id}
              className="card"
              style={{ padding: 12, textAlign: 'center', position: 'relative' }}
            >
              <button
                onClick={() => {
                  if (window.confirm(`「${yarn.name}」を削除しますか？`)) {
                    onDeleteYarn(yarn.id);
                  }
                }}
                style={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  color: 'var(--text-muted)',
                  padding: 4,
                }}
                aria-label="毛糸を削除"
              >
                <Trash2 size={13} />
              </button>

              <div className="yarn-swatch" style={{ background: yarn.colorHex }} />
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  marginBottom: 2,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {yarn.name}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>
                {yarn.brand} · {yarn.weight}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                }}
              >
                <button
                  className="icon-btn subtle-circle"
                  style={{ width: 26, height: 26 }}
                  onClick={() => onUpdateYarnBalls(yarn.id, -1)}
                  aria-label="1玉減らす"
                >
                  <Minus size={13} />
                </button>
                <span style={{ fontSize: 13, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                  {yarn.balls} 玉
                </span>
                <button
                  className="icon-btn subtle-circle"
                  style={{ width: 26, height: 26 }}
                  onClick={() => onUpdateYarnBalls(yarn.id, 1)}
                  aria-label="1玉増やす"
                >
                  <Plus size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {showAdd && (
        <div className="sheet-backdrop" onClick={() => setShowAdd(false)}>
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-header">
              <button className="icon-btn" onClick={() => setShowAdd(false)}>
                <X size={20} />
              </button>
              <span className="sheet-title">毛糸を登録</span>
              <div style={{ width: 36 }} />
            </div>
            <form className="sheet-body" onSubmit={handleAdd}>
              <div className="form-group">
                <label className="form-label">毛糸名・色名 *</label>
                <input
                  className="form-input"
                  placeholder="例: メリノウール オートミール"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="form-group">
                  <label className="form-label">メーカー</label>
                  <input
                    className="form-input"
                    placeholder="例: DARUMA"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">玉数</label>
                  <input
                    className="form-input"
                    type="number"
                    min={0}
                    value={balls}
                    onChange={(e) => setBalls(Number(e.target.value))}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '90px 1fr', gap: 10 }}>
                <div className="form-group">
                  <label className="form-label">色見本</label>
                  <input
                    type="color"
                    value={colorHex}
                    onChange={(e) => setColorHex(e.target.value)}
                    style={{
                      width: '100%',
                      height: 42,
                      borderRadius: 10,
                      border: '1px solid var(--border-strong)',
                      background: 'var(--bg-surface)',
                      padding: 4,
                    }}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">色グループ</label>
                  <select
                    className="form-select"
                    value={colorGroup}
                    onChange={(e) => setColorGroup(e.target.value as YarnItem['colorGroup'])}
                  >
                    <option value="neutral">ベージュ・白系</option>
                    <option value="warm">暖色系</option>
                    <option value="pink">ピンク系</option>
                    <option value="green">グリーン系</option>
                    <option value="cool">ブルー・紫系</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">太さ・容量</label>
                <input
                  className="form-input"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary">
                ストックに追加
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
