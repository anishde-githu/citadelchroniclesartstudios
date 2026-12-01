import { useState } from 'react';
import { supabase } from '../../services/supabase';
import { deleteMedia, fmtDate, must, uploadMedia, validateImage } from '../../services/api';
import { Busy, Field, ImagePicker, Modal, useLoad, useToast } from '../../components/ui';

const CATS = ['general', 'home', 'about', 'team', 'services', 'banners'];

export default function MediaLibrary() {
  const notify = useToast();
  const [cat, setCat] = useState('');
  const [up, setUp] = useState(false);
  const { data, loading, error, reload } = useLoad(async () => must(await supabase.from('media').select('*').order('created_at', { ascending: false })), []);
  const rows = (data || []).filter((m) => !cat || m.category === cat);
  const copy = async (m) => { try { await navigator.clipboard.writeText(m.url); notify('Image URL copied.'); } catch { window.prompt('Copy this URL:', m.url); } };
  const remove = async (m) => {
    if (!window.confirm(`Delete “${m.name}”? Any page still using this image will show a broken picture.`)) return;
    try { await deleteMedia(m); notify('Deleted.'); reload(); } catch (e) { notify(e.message, 'error'); }
  };
  return (
    <>
      <div><p className="pt-eyebrow">Files</p><h1>Media Library</h1><p className="pt-muted small">Images for website sections. Pick them from any image field in Website Content or Services. Gallery artworks are managed in Gallery &amp; Collections.</p></div>
      <div className="pt-row" style={{ justifyContent: 'flex-start' }}>
        <button className="pt-btn solid" onClick={() => setUp(true)}>+ Upload images</button>
        <select className="pt-input" style={{ maxWidth: 200 }} value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
      </div>
      <Busy loading={loading} error={error}>
        {rows.length === 0 ? <p className="pt-muted">No images yet.</p> : (
          <div className="pt-grid">{rows.map((m) => (
            <div className="pt-art" key={m.id}><img src={m.url} alt={m.name} loading="lazy" />
              <div><span className="small" style={{ wordBreak: 'break-all' }}>{m.name}</span><span className="pt-muted small">{m.category} · {Math.round((m.size_bytes || 0) / 1024)} KB · {fmtDate(m.created_at)}</span>
                <div className="pt-actions" style={{ justifyContent: 'flex-start' }}><button className="pt-btn ghost sm" onClick={() => copy(m)}>Copy URL</button><button className="pt-btn danger sm" onClick={() => remove(m)}>Delete</button></div></div></div>))}</div>)}
      </Busy>
      {up && <Upload onClose={() => setUp(false)} onDone={() => { setUp(false); reload(); }} />}
    </>
  );
}

function Upload({ onClose, onDone }) {
  const notify = useToast();
  const [files, setFiles] = useState([]);
  const [cat, setCat] = useState('general');
  const [p, setP] = useState(null);
  const go = async () => {
    if (!files.length) return notify('Choose at least one image.', 'error');
    const bad = [];
    for (let i = 0; i < files.length; i++) { setP({ i: i + 1, n: files.length, name: files[i].name }); try { await uploadMedia(files[i], cat); } catch (e) { bad.push(`${files[i].name}: ${e.message}`); } }
    setP(null);
    if (bad.length) notify(`${files.length - bad.length} uploaded, ${bad.length} failed. ${bad[0]}`, 'error'); else notify(`${files.length} image(s) uploaded.`);
    onDone();
  };
  return (
    <Modal title="Upload images" onClose={p ? () => {} : onClose}>
      <ImagePicker files={files} onChange={setFiles} validate={validateImage} />
      <Field label="Category"><select value={cat} onChange={(e) => setCat(e.target.value)}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></Field>
      {p && <div><div style={{ height: 6, background: 'var(--c-line)' }}><div style={{ height: 6, width: `${((p.i - 1) / p.n) * 100}%`, background: 'var(--c-gold)', transition: 'width .3s' }} /></div><p className="pt-muted small">Uploading {p.i} of {p.n}: {p.name}</p></div>}
      <button className="pt-btn solid" disabled={!!p} onClick={go}>{p ? 'Uploading…' : 'Upload'}</button>
    </Modal>
  );
}
