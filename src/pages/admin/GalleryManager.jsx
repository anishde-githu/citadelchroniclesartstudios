import { useMemo, useState } from 'react';
import { supabase } from '../../services/supabase';
import { deleteStoredFile, must, resolveArtworkImages, slugify, uploadImage, validateImage } from '../../services/api';
import { Badge, Busy, Field, ImagePicker, Modal, useLoad, useToast } from '../../components/ui';

export default function GalleryManager() {
  const [tab, setTab] = useState('categories');
  const { data, loading, error, reload } = useLoad(async () => {
    const [categories, artworks, collections, links, artists] = await Promise.all([
      supabase.from('gallery_categories').select('*').order('sort_order').order('name'),
      supabase.from('artworks').select('*').order('created_at', { ascending: false }),
      supabase.from('collections').select('*').order('sort_order').order('created_at'),
      supabase.from('collection_artworks').select('*').order('sort_order'),
      supabase.from('artist_profiles').select('user_id,display_name').order('display_name'),
    ]);
    return {
      categories: must(categories),
      artworks: await resolveArtworkImages(must(artworks)),
      collections: must(collections),
      links: must(links),
      artists: must(artists),
    };
  }, []);
  return (
    <>
      <div><p className="pt-eyebrow">Public gallery</p><h1>Gallery &amp; Collections</h1></div>
      <div className="pt-tabs">
        {[['categories', 'Categories'], ['artworks', 'Artworks'], ['collections', 'Collections']].map(([k, l]) =>
          <button key={k} className={`pt-tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      <Busy loading={loading} error={error}>
        {data && tab === 'categories' && <Categories data={data} reload={reload} />}
        {data && tab === 'artworks' && <Artworks data={data} reload={reload} />}
        {data && tab === 'collections' && <Collections data={data} reload={reload} />}
      </Busy>
    </>
  );
}

/* ====================== CATEGORIES ====================== */
function Categories({ data, reload }) {
  const notify = useToast();
  const [edit, setEdit] = useState(null);
  const counts = useMemo(() => data.artworks.reduce((m, a) => ((m[a.category_id] = (m[a.category_id] || 0) + 1), m), {}), [data.artworks]);
  const cats = data.categories;

  async function move(i, dir) {
    const j = i + dir; if (j < 0 || j >= cats.length) return;
    const a = cats[i], b = cats[j];
    try {
      // renumber everything so equal sort_orders can't break swapping
      const list = cats.map((c) => c.id); [list[i], list[j]] = [list[j], list[i]];
      await Promise.all(list.map((id, n) => supabase.from('gallery_categories').update({ sort_order: n + 1 }).eq('id', id).then(must)));
      void a; void b; reload();
    } catch (e) { notify(e.message, 'error'); }
  }
  async function toggle(c) {
    try { must(await supabase.from('gallery_categories').update({ is_published: !c.is_published }).eq('id', c.id)); notify(c.is_published ? 'Category hidden.' : 'Category published.'); reload(); }
    catch (e) { notify(e.message, 'error'); }
  }
  async function remove(c) {
    const n = counts[c.id] || 0;
    if (!window.confirm(`Delete “${c.name}”?${n ? ` Its ${n} artwork(s) will NOT be deleted but will become uncategorised.` : ''}`)) return;
    try { must(await supabase.from('gallery_categories').delete().eq('id', c.id)); notify('Category deleted.'); reload(); }
    catch (e) { notify(e.message, 'error'); }
  }

  return (
    <>
      <div><button className="pt-btn solid" onClick={() => setEdit({})}>+ Add category</button></div>
      <div className="pt-list">{cats.map((c, i) => (
        <div className="pt-cat-row" key={c.id}>
          {c.cover_url ? <img src={c.cover_url} alt="" /> : <div className="pt-cat-ph" />}
          <div><b>{c.parent_id ? '↳ ' : ''}{c.name}</b> {!c.is_published && <Badge tone="grey">Hidden</Badge>}
            <div className="pt-muted small">{c.group_name || 'No group'} · {counts[c.id] || 0} artwork(s)</div></div>
          <div className="pt-actions">
            <button className="pt-btn ghost sm" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">↑</button>
            <button className="pt-btn ghost sm" disabled={i === cats.length - 1} onClick={() => move(i, 1)} aria-label="Move down">↓</button>
            <button className="pt-btn ghost sm" onClick={() => setEdit(c)}>Edit</button>
            <button className="pt-btn ghost sm" onClick={() => toggle(c)}>{c.is_published ? 'Hide' : 'Publish'}</button>
            <button className="pt-btn danger sm" onClick={() => remove(c)}>Delete</button>
          </div>
        </div>))}</div>
      {edit && <CategoryForm c={edit} cats={cats} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />}
    </>
  );
}

function CategoryForm({ c, cats, onClose, onSaved }) {
  const notify = useToast();
  const [f, setF] = useState({ name: c.name || '', description: c.description || '', group_name: c.group_name || '', parent_id: c.parent_id || '', is_published: c.is_published ?? true });
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  async function save() {
    if (!f.name.trim()) return notify('Category name is required.', 'error');
    setBusy(true);
    try {
      const row = { name: f.name.trim(), description: f.description, group_name: f.group_name || null, parent_id: f.parent_id || null, is_published: f.is_published };
      if (files[0]) row.cover_url = (await uploadImage('gallery', files[0], 'categories')).url;
      if (c.id) must(await supabase.from('gallery_categories').update(row).eq('id', c.id));
      else {
        let slug = slugify(f.name);
        if (cats.some((x) => x.slug === slug)) slug += `-${Date.now().toString(36)}`;
        must(await supabase.from('gallery_categories').insert({ ...row, slug, sort_order: (cats.at(-1)?.sort_order || 0) + 1 }));
      }
      notify('Category saved.'); onSaved();
    } catch (e) { notify(e.message, 'error'); } finally { setBusy(false); }
  }
  return (
    <Modal title={c.id ? 'Edit category' : 'New category'} onClose={onClose}>
      <Field label="Name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
      <Field label="Description"><textarea rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
      <Field label="Group (e.g. Traditional Art)"><input list="grp" value={f.group_name} onChange={(e) => setF({ ...f, group_name: e.target.value })} />
        <datalist id="grp">{[...new Set(cats.map((x) => x.group_name).filter(Boolean))].map((g) => <option key={g} value={g} />)}</datalist></Field>
      <Field label="Parent category (makes this a subcategory)"><select value={f.parent_id} onChange={(e) => setF({ ...f, parent_id: e.target.value })}>
        <option value="">None — top level</option>{cats.filter((x) => x.id !== c.id && !x.parent_id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
      <Field label={`Cover image${c.cover_url ? ' (choose a file to replace)' : ''}`}><ImagePicker files={files} onChange={setFiles} multiple={false} validate={validateImage} /></Field>
      <label className="pt-check"><input type="checkbox" checked={f.is_published} onChange={(e) => setF({ ...f, is_published: e.target.checked })} /><span>Published on the public gallery</span></label>
      <button className="pt-btn solid" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save category'}</button>
    </Modal>
  );
}

/* ====================== ARTWORKS ====================== */
function Artworks({ data, reload }) {
  const notify = useToast();
  const [upload, setUpload] = useState(false);
  const [edit, setEdit] = useState(null);
  const [cat, setCat] = useState('');
  const [state, setState] = useState('');
  const [q, setQ] = useState('');
  const catName = Object.fromEntries(data.categories.map((c) => [c.id, c.name]));
  const rows = data.artworks.filter((a) =>
    (!cat || a.category_id === cat || (cat === 'none' && !a.category_id)) &&
    (!state || (state === 'published' ? a.is_published : !a.is_published)) &&
    `${a.title} ${a.artist_name} ${(a.tags || []).join(' ')}`.toLowerCase().includes(q.toLowerCase()));

  async function patch(a, v, ok) { try { must(await supabase.from('artworks').update(v).eq('id', a.id)); notify(ok); reload(); } catch (e) { notify(e.message, 'error'); } }
  async function remove(a) {
    if (!window.confirm(`Delete “${a.title}” permanently? The image file will be removed too.`)) return;
    try { must(await supabase.from('artworks').delete().eq('id', a.id)); await deleteStoredFile(a.image_bucket || 'gallery', a.image_path); notify('Artwork deleted.'); reload(); }
    catch (e) { notify(e.message, 'error'); }
  }

  return (
    <>
      <div className="pt-row" style={{ justifyContent: 'flex-start' }}>
        <button className="pt-btn solid" onClick={() => setUpload(true)}>+ Upload artworks</button>
        <input className="pt-input" style={{ maxWidth: 240 }} placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="pt-input" style={{ maxWidth: 220 }} value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">All categories</option><option value="none">Uncategorised</option>{data.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select className="pt-input" style={{ maxWidth: 180 }} value={state} onChange={(e) => setState(e.target.value)}>
          <option value="">Any status</option><option value="published">Published</option><option value="unpublished">Unpublished / pending</option></select>
      </div>
      {rows.length === 0 ? <p className="pt-muted">{data.artworks.length ? 'No artworks match.' : 'No artworks yet. Upload your first images above.'}</p> : (
        <div className="pt-grid">{rows.map((a) => (
          <div className="pt-art" key={a.id}>
            <img src={a.image_url} alt={a.title} loading="lazy" />
            <div>
              <b>{a.title}</b>
              <span className="pt-muted small">{catName[a.category_id] || 'Uncategorised'}{a.artist_name ? ` · ${a.artist_name}` : ''}</span>
              <div>{a.is_published ? <Badge tone="green">Published</Badge> : <Badge tone="grey">{a.submitted_by ? 'Artist upload — pending' : 'Unpublished'}</Badge>} {a.is_featured && <Badge>Featured</Badge>}</div>
              <div className="pt-actions" style={{ justifyContent: 'flex-start' }}>
                <button className="pt-btn ghost sm" onClick={() => setEdit(a)}>Edit</button>
                <button className="pt-btn ghost sm" onClick={() => patch(a, { is_published: !a.is_published }, a.is_published ? 'Unpublished.' : 'Published.')}>{a.is_published ? 'Unpublish' : 'Publish'}</button>
                <button className="pt-btn ghost sm" onClick={() => patch(a, { is_featured: !a.is_featured }, a.is_featured ? 'Unfeatured.' : 'Featured.')}>{a.is_featured ? '★' : '☆'}</button>
                <button className="pt-btn danger sm" onClick={() => remove(a)}>Delete</button>
              </div>
            </div>
          </div>))}</div>
      )}
      {upload && <UploadArtworks data={data} onClose={() => setUpload(false)} onDone={() => { setUpload(false); reload(); }} />}
      {edit && <EditArtwork a={edit} data={data} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />}
    </>
  );
}

const prettyName = (n) => n.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();

function ArtworkFields({ f, setF, data }) {
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  return (
    <>
      <Field label="Art form / category"><select value={f.category_id} onChange={set('category_id')}>
        <option value="">Uncategorised</option>{data.categories.map((c) => <option key={c.id} value={c.id}>{c.group_name ? `${c.group_name} — ` : ''}{c.name}</option>)}</select></Field>
      <Field label="Artist"><select value={f.artist_id} onChange={(e) => { const a = data.artists.find((x) => x.user_id === e.target.value); setF({ ...f, artist_id: e.target.value, artist_name: a ? a.display_name : f.artist_name }); }}>
        <option value="">— none / external —</option>{data.artists.map((a) => <option key={a.user_id} value={a.user_id}>{a.display_name}</option>)}</select></Field>
      <Field label="Artist name (shown publicly)"><input value={f.artist_name} onChange={set('artist_name')} /></Field>
      <div className="pt-two">
        <Field label="Medium (optional)"><input value={f.medium} onChange={set('medium')} /></Field>
        <Field label="Dimensions (optional)"><input value={f.dimensions} onChange={set('dimensions')} placeholder="e.g. 60 × 90 cm" /></Field>
      </div>
      <div className="pt-two">
        <Field label="Created on (optional)"><input type="date" value={f.created_on} onChange={set('created_on')} /></Field>
        <Field label="Tags (comma separated)"><input value={f.tags} onChange={set('tags')} /></Field>
      </div>
      <label className="pt-check"><input type="checkbox" checked={f.is_featured} onChange={set('is_featured')} /><span>Featured artwork</span></label>
      <label className="pt-check"><input type="checkbox" checked={f.is_published} onChange={set('is_published')} /><span>Publish on the public gallery</span></label>
    </>
  );
}
const emptyArt = { category_id: '', artist_id: '', artist_name: '', medium: '', dimensions: '', created_on: '', tags: '', is_featured: false, is_published: true };
const toRow = (f) => ({
  category_id: f.category_id || null, artist_id: f.artist_id || null, artist_name: f.artist_name || null, medium: f.medium || null,
  dimensions: f.dimensions || null, created_on: f.created_on || null, is_featured: f.is_featured, is_published: f.is_published,
  tags: f.tags.split(',').map((t) => t.trim()).filter(Boolean),
});

function UploadArtworks({ data, onClose, onDone }) {
  const notify = useToast();
  const [files, setFiles] = useState([]);
  const [titles, setTitles] = useState({});
  const [f, setF] = useState(emptyArt);
  const [progress, setProgress] = useState(null);
  async function go() {
    if (!files.length) return notify('Choose at least one image.', 'error');
    const failed = [];
    for (let i = 0; i < files.length; i++) {
      setProgress({ i: i + 1, n: files.length, name: files[i].name });
      try {
        const up = await uploadImage('gallery', files[i], 'artworks');
        const key = files[i].name + files[i].size;
        const ins = await supabase.from('artworks').insert({ ...toRow(f), title: (titles[key] || prettyName(files[i].name)) || 'Untitled', image_url: up.url, image_path: up.path, image_bucket: 'gallery' });
        if (ins.error) { await deleteStoredFile('gallery', up.path); throw new Error(ins.error.message); }
      } catch (e) { failed.push(`${files[i].name}: ${e.message}`); }
    }
    setProgress(null);
    if (failed.length) notify(`${files.length - failed.length} uploaded, ${failed.length} failed. ${failed[0]}`, 'error');
    else notify(`${files.length} artwork(s) uploaded.`);
    onDone();
  }
  return (
    <Modal title="Upload artworks" onClose={progress ? () => {} : onClose} wide>
      <ImagePicker files={files} onChange={setFiles} validate={validateImage} />
      {files.length > 0 && <div className="pt-list">{files.map((file) => { const key = file.name + file.size; return (
        <Field key={key} label={file.name}><input value={titles[key] ?? prettyName(file.name)} onChange={(e) => setTitles({ ...titles, [key]: e.target.value })} placeholder="Title" /></Field>); })}</div>}
      <p className="pt-muted small">Category, artist and the options below apply to every image in this batch. You can edit each artwork afterwards.</p>
      <ArtworkFields f={f} setF={setF} data={data} />
      {progress && <div><div style={{ height: 6, background: 'var(--c-line)' }}><div style={{ height: 6, width: `${((progress.i - 1) / progress.n) * 100}%`, background: 'var(--c-gold)', transition: 'width .3s' }} /></div>
        <p className="pt-muted small">Uploading {progress.i} of {progress.n}: {progress.name}</p></div>}
      <button className="pt-btn solid" disabled={!!progress} onClick={go}>{progress ? 'Uploading…' : `Upload ${files.length || ''} image(s)`}</button>
    </Modal>
  );
}

function EditArtwork({ a, data, onClose, onSaved }) {
  const notify = useToast();
  const [title, setTitle] = useState(a.title);
  const [description, setDescription] = useState(a.description || '');
  const [f, setF] = useState({ ...emptyArt, category_id: a.category_id || '', artist_id: a.artist_id || '', artist_name: a.artist_name || '', medium: a.medium || '',
    dimensions: a.dimensions || '', created_on: a.created_on || '', tags: (a.tags || []).join(', '), is_featured: a.is_featured, is_published: a.is_published });
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  async function save() {
    if (!title.trim()) return notify('Title is required.', 'error');
    setBusy(true);
    try {
      const row = { ...toRow(f), title: title.trim(), description };
      let oldPath = null;
      if (files[0]) { const up = await uploadImage('gallery', files[0], 'artworks'); row.image_url = up.url; row.image_path = up.path; row.image_bucket = 'gallery'; oldPath = a.image_path; }
      must(await supabase.from('artworks').update(row).eq('id', a.id));
      if (oldPath) await deleteStoredFile(a.image_bucket || 'gallery', oldPath);
      notify('Artwork saved.'); onSaved();
    } catch (e) { notify(e.message, 'error'); } finally { setBusy(false); }
  }
  return (
    <Modal title="Edit artwork" onClose={onClose} wide>
      <img src={a.image_url} alt="" style={{ maxHeight: 200, objectFit: 'contain' }} />
      <Field label="Replace image (optional)"><ImagePicker files={files} onChange={setFiles} multiple={false} validate={validateImage} /></Field>
      <Field label="Title"><input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
      <Field label="Description"><textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
      <ArtworkFields f={f} setF={setF} data={data} />
      <button className="pt-btn solid" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save artwork'}</button>
    </Modal>
  );
}

/* ====================== COLLECTIONS ====================== */
function Collections({ data, reload }) {
  const notify = useToast();
  const [edit, setEdit] = useState(null);
  const countOf = (id) => data.links.filter((l) => l.collection_id === id).length;
  async function toggle(c) { try { must(await supabase.from('collections').update({ is_published: !c.is_published }).eq('id', c.id)); notify(c.is_published ? 'Unpublished.' : 'Published.'); reload(); } catch (e) { notify(e.message, 'error'); } }
  async function remove(c) {
    if (!window.confirm(`Delete collection “${c.title}”? The artworks themselves are kept.`)) return;
    try { must(await supabase.from('collections').delete().eq('id', c.id)); notify('Collection deleted.'); reload(); } catch (e) { notify(e.message, 'error'); }
  }
  return (
    <>
      <div><button className="pt-btn solid" onClick={() => setEdit({})}>+ New collection</button></div>
      {data.collections.length === 0 && <p className="pt-muted">No collections yet.</p>}
      <div className="pt-list">{data.collections.map((c) => (
        <div className="pt-cat-row" key={c.id}>
          {c.cover_url ? <img src={c.cover_url} alt="" /> : <div className="pt-cat-ph" />}
          <div><b>{c.title}</b> {c.is_published ? <Badge tone="green">Published</Badge> : <Badge tone="grey">Draft</Badge>}<div className="pt-muted small">{countOf(c.id)} artwork(s)</div></div>
          <div className="pt-actions">
            <button className="pt-btn ghost sm" onClick={() => setEdit(c)}>Edit</button>
            <button className="pt-btn ghost sm" onClick={() => toggle(c)}>{c.is_published ? 'Unpublish' : 'Publish'}</button>
            <button className="pt-btn danger sm" onClick={() => remove(c)}>Delete</button>
          </div>
        </div>))}</div>
      {edit && <CollectionForm c={edit} data={data} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />}
    </>
  );
}

function CollectionForm({ c, data, onClose, onSaved }) {
  const notify = useToast();
  const [f, setF] = useState({ title: c.title || '', description: c.description || '', is_published: c.is_published ?? false });
  const [sel, setSel] = useState(() => data.links.filter((l) => l.collection_id === c.id).sort((a, b) => a.sort_order - b.sort_order).map((l) => l.artwork_id));
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const byId = Object.fromEntries(data.artworks.map((a) => [a.id, a]));
  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const move = (i, d) => setSel((s) => { const n = [...s]; const j = i + d; if (j < 0 || j >= n.length) return s; [n[i], n[j]] = [n[j], n[i]]; return n; });
  async function save() {
    if (!f.title.trim()) return notify('Collection name is required.', 'error');
    setBusy(true);
    try {
      const row = { title: f.title.trim(), description: f.description, is_published: f.is_published };
      if (files[0]) row.cover_url = (await uploadImage('gallery', files[0], 'collections')).url;
      let id = c.id;
      if (id) must(await supabase.from('collections').update(row).eq('id', id));
      else id = must(await supabase.from('collections').insert(row).select('id').single()).id;
      must(await supabase.from('collection_artworks').delete().eq('collection_id', id));
      if (sel.length) must(await supabase.from('collection_artworks').insert(sel.map((artwork_id, i) => ({ collection_id: id, artwork_id, sort_order: i }))));
      notify('Collection saved.'); onSaved();
    } catch (e) { notify(e.message, 'error'); } finally { setBusy(false); }
  }
  return (
    <Modal title={c.id ? 'Edit collection' : 'New collection'} onClose={onClose} wide>
      <Field label="Name"><input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
      <Field label="Description"><textarea rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
      <Field label={`Cover image${c.cover_url ? ' (choose a file to replace)' : ''}`}><ImagePicker files={files} onChange={setFiles} multiple={false} validate={validateImage} /></Field>
      <label className="pt-check"><input type="checkbox" checked={f.is_published} onChange={(e) => setF({ ...f, is_published: e.target.checked })} /><span>Published</span></label>
      <div className="pt-two">
        <div><h3>Choose artworks</h3>
          <div className="pt-grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(90px,1fr))', maxHeight: 320, overflow: 'auto' }}>
            {data.artworks.map((a) => <button type="button" key={a.id} onClick={() => toggle(a.id)} title={a.title}
              style={{ padding: 0, border: sel.includes(a.id) ? '3px solid var(--c-gold)' : '1px solid var(--c-line)', background: 'none', cursor: 'pointer' }}>
              <img src={a.image_url} alt={a.title} style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block' }} /></button>)}
          </div>
          {data.artworks.length === 0 && <p className="pt-muted">Upload artworks first.</p>}</div>
        <div><h3>Order ({sel.length})</h3>
          <div className="pt-list" style={{ maxHeight: 320, overflow: 'auto' }}>{sel.map((id, i) => byId[id] && (
            <div className="pt-item" key={id}><span className="small">{i + 1}. {byId[id].title}</span>
              <span className="pt-actions"><button type="button" className="pt-btn ghost sm" onClick={() => move(i, -1)}>↑</button><button type="button" className="pt-btn ghost sm" onClick={() => move(i, 1)}>↓</button>
                <button type="button" className="pt-btn danger sm" onClick={() => toggle(id)}>×</button></span></div>))}</div></div>
      </div>
      <button className="pt-btn solid" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save collection'}</button>
    </Modal>
  );
}
