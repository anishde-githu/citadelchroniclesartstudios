import { supabase } from '../services/supabase';
import { uploadMedia, validateImage } from '../services/api';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

/* ---------- toasts ---------- */
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const notify = useCallback((message, type = 'ok') => {
    const id = Math.random().toString(36).slice(2);
    setItems((l) => [...l, { id, message, type }]);
    setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), type === 'error' ? 6000 : 3200);
  }, []);
  return (
    <ToastCtx.Provider value={notify}>
      {children}
      <div className="pt-toasts" role="status" aria-live="polite">
        {items.map((t) => <div key={t.id} className={`pt-toast ${t.type}`}>{t.message}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- data loading ---------- */
export function useLoad(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const reload = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try { setState({ data: await fnRef.current(), loading: false, error: null }); }
    catch (e) { setState({ data: null, loading: false, error: e.message || String(e) }); }
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { reload(); }, deps);
  return { ...state, reload };
}

/* ---------- small pieces ---------- */
export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);
  return (
    <div className="pt-modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`pt-modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="pt-modal-head"><h3>{title}</h3><button className="pt-x" onClick={onClose} aria-label="Close">×</button></div>
        <div className="pt-modal-body">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, children, hint }) {
  return <label className="pt-field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}

export const Busy = ({ loading, error, children }) =>
  loading ? <p className="pt-muted">Loading…</p> : error ? <p className="pt-error">{error}</p> : children;

export const Badge = ({ tone = 'gold', children }) => <span className={`pt-badge ${tone}`}>{children}</span>;

/** Multi-file picker with previews. onChange gets File[]; shows validation errors via onError. */
export function ImagePicker({ files, onChange, multiple = true, validate }) {
  const [urls, setUrls] = useState([]);
  useEffect(() => {
    const u = files.map((f) => URL.createObjectURL(f));
    setUrls(u);
    return () => u.forEach(URL.revokeObjectURL);
  }, [files]);
  const pick = (e) => {
    const list = Array.from(e.target.files || []);
    const good = [];
    for (const f of list) { const p = validate?.(f); if (p) alert(p); else good.push(f); }
    onChange(multiple ? [...files, ...good] : good.slice(0, 1));
    e.target.value = '';
  };
  return (
    <div className="pt-picker">
      <label className="pt-btn ghost">
        {multiple ? 'Choose images…' : 'Choose image…'}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple={multiple} onChange={pick} hidden />
      </label>
      <div className="pt-thumbs">
        {urls.map((u, i) => (
          <div key={u} className="pt-thumb">
            <img src={u} alt="" />
            <button type="button" onClick={() => onChange(files.filter((_, j) => j !== i))} aria-label="Remove">×</button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ====================== content-editor building blocks ====================== */

/** Image URL input with direct upload and a pick-from-media-library dialog. */
export function ImageField({ label, value, onChange, category = 'general' }) {
  const notify = useToast();
  const [busy, setBusy] = useState(false);
  const [lib, setLib] = useState(false);
  async function pick(e) {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    const bad = validateImage(file); if (bad) return notify(bad, 'error');
    setBusy(true);
    try { const up = await uploadMedia(file, category); onChange(up.url); notify('Image uploaded.'); }
    catch (err) { notify(err.message, 'error'); } finally { setBusy(false); }
  }
  return (
    <div className="pt-field">
      <span>{label}</span>
      <div className="pt-imgfield">
        {value ? <img src={value} alt="" /> : <div className="pt-cat-ph" />}
        <div style={{ display: 'grid', gap: 6, flex: 1 }}>
          <input className="pt-input" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="Image URL, upload, or choose from library" />
          <div className="pt-actions" style={{ justifyContent: 'flex-start' }}>
            <label className="pt-btn ghost sm">{busy ? 'Uploading…' : 'Upload'}<input type="file" accept="image/*" hidden onChange={pick} disabled={busy} /></label>
            <button type="button" className="pt-btn ghost sm" onClick={() => setLib(true)}>Library</button>
            {value && <button type="button" className="pt-btn danger sm" onClick={() => onChange('')}>Clear</button>}
          </div>
        </div>
      </div>
      {lib && <MediaPicker onClose={() => setLib(false)} onPick={(u) => { onChange(u); setLib(false); }} />}
    </div>
  );
}

export function MediaPicker({ onPick, onClose }) {
  const { data, loading, error } = useLoad(async () => {
    const r = await supabase.from('media').select('*').order('created_at', { ascending: false }).limit(200);
    if (r.error) throw new Error(r.error.message);
    return r.data;
  }, []);
  return (
    <Modal title="Media library" onClose={onClose} wide>
      <Busy loading={loading} error={error}>
        {data?.length === 0 && <p className="pt-muted">The library is empty. Upload images from Admin → Media Library or with the Upload button.</p>}
        <div className="pt-grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(120px,1fr))' }}>
          {data?.map((m) => (
            <button type="button" key={m.id} onClick={() => onPick(m.url)} style={{ padding: 0, border: '1px solid var(--c-line)', background: '#fff', cursor: 'pointer' }} title={m.name}>
              <img src={m.url} alt={m.name} style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block' }} />
            </button>))}
        </div>
      </Busy>
    </Modal>
  );
}

/** Editable list of paragraphs/strings. */
export function StringList({ label, items, onChange, rows = 3 }) {
  const set = (i, v) => onChange(items.map((x, j) => (j === i ? v : x)));
  return (
    <div className="pt-field"><span>{label}</span>
      {items.map((t, i) => (
        <div key={i} className="pt-row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
          <textarea className="pt-input" rows={rows} value={t} onChange={(e) => set(i, e.target.value)} />
          <button type="button" className="pt-btn danger sm" onClick={() => window.confirm('Remove this paragraph?') && onChange(items.filter((_, j) => j !== i))}>×</button>
        </div>))}
      <div><button type="button" className="pt-btn ghost sm" onClick={() => onChange([...items, ''])}>+ Add</button></div>
    </div>
  );
}

/** Add / edit / delete / reorder a list of objects. `render(item, update)` draws the fields. */
export function ListEditor({ label, items, onChange, newItem, render, titleOf }) {
  const move = (i, d) => { const j = i + d; if (j < 0 || j >= items.length) return; const n = [...items]; [n[i], n[j]] = [n[j], n[i]]; onChange(n); };
  return (
    <div className="pt-field"><span>{label}</span>
      {items.length === 0 && <p className="pt-muted small">Nothing here yet.</p>}
      {items.map((it, i) => (
        <details key={i} className="pt-card" style={{ padding: '10px 14px' }}>
          <summary style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', gap: 10 }}>
            <b>{titleOf ? titleOf(it, i) : `Item ${i + 1}`}</b>
            <span className="pt-actions">
              <button type="button" className="pt-btn ghost sm" onClick={(e) => { e.preventDefault(); move(i, -1); }}>↑</button>
              <button type="button" className="pt-btn ghost sm" onClick={(e) => { e.preventDefault(); move(i, 1); }}>↓</button>
              <button type="button" className="pt-btn danger sm" onClick={(e) => { e.preventDefault(); if (window.confirm('Delete this item?')) onChange(items.filter((_, j) => j !== i)); }}>Delete</button>
            </span>
          </summary>
          <div style={{ display: 'grid', gap: 12, paddingTop: 12 }}>{render(it, (patch) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x))))}</div>
        </details>))}
      <div><button type="button" className="pt-btn ghost sm" onClick={() => onChange([...items, typeof newItem === 'function' ? newItem() : { ...newItem }])}>+ Add</button></div>
    </div>
  );
}
