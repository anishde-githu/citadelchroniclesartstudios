import { Fragment, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../services/supabase';
import { deleteStoredFile, financeOf, fmtDate, money, must, resolveArtworkImages, signedUrl, uploadImage, uploadPrivateImage, validateImage } from '../../services/api';
import { Badge, Busy, Field, ImagePicker, Modal, useLoad, useToast } from '../../components/ui';
import NotificationList, { useUnread } from '../../components/Notifications';
import '../../styles/portal.css';

const show = (v) => (Array.isArray(v) ? v.join(', ') : v && typeof v === 'object' ? JSON.stringify(v) : String(v ?? ''));

export default function ArtistPortal() {
  const { profile, user, signOut } = useAuth();
  const [tab, setTab] = useState('assignments');
  const [unread, refreshUnread] = useUnread(user.id);
  return (
    <main className="pt-page">
      <div className="pt-page-head">
        <div><p className="pt-eyebrow">Artist studio</p><h1>Welcome, {profile.full_name || profile.email}</h1></div>
        <button className="pt-btn" onClick={signOut}>Sign out</button>
      </div>
      <div className="pt-tabs">{[['assignments', 'Assignments'], ['portfolio', 'Portfolio'], ['notifications', `Notifications${unread ? ` (${unread})` : ''}`], ['profile', 'Profile'], ['earnings', 'Earnings']].map(([k, l]) =>
        <button key={k} className={`pt-tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === 'assignments' && <Assignments />}
      {tab === 'portfolio' && <Portfolio />}
      {tab === 'profile' && <ArtistProfile />}
      {tab === 'notifications' && <NotificationList onChange={refreshUnread} />}
      {tab === 'earnings' && <Earnings />}
    </main>
  );
}

function Assignments() {
  const notify = useToast();
  const [open, setOpen] = useState(null);
  const { data, loading, error, reload } = useLoad(async () => must(await supabase.from('artist_order_briefs').select('*').order('created_at', { ascending: false })), []);
  async function respond(o, accept) {
    if (!window.confirm(`${accept ? 'Accept' : 'Decline'} commission ${o.reference}?`)) return;
    try { must(await supabase.rpc('respond_assignment', { p_order: o.id, p_accept: accept })); notify(accept ? 'Assignment accepted.' : 'Assignment declined.'); reload(); }
    catch (e) { notify(e.message, 'error'); }
  }
  return (
    <Busy loading={loading} error={error}>
      {data?.length === 0 ? <div className="pt-card"><h3>No assignments</h3><p className="pt-muted">Commissions the studio assigns to you will appear here.</p></div> : (
        <div className="pt-list">{data?.map((o) => (
          <div className="pt-item" key={o.id}>
            <div><b>{o.reference}</b> <span className="pt-muted small">{o.service?.name} · {fmtDate(o.created_at)}</span>
              <div><Badge tone={o.assignment_status === 'offered' ? 'gold' : 'green'}>{o.assignment_status === 'offered' ? 'Awaiting your response' : 'Accepted'}</Badge> <span className="pt-muted small">{o.status.replace(/_/g, ' ')}</span></div></div>
            <div className="pt-actions">
              {o.assignment_status === 'offered' ? <>
                <button className="pt-btn solid sm" onClick={() => respond(o, true)}>Accept</button>
                <button className="pt-btn danger sm" onClick={() => respond(o, false)}>Decline</button>
                <button className="pt-btn ghost sm" onClick={() => setOpen(o)}>Preview brief</button></>
                : <button className="pt-btn ghost sm" onClick={() => setOpen(o)}>Open project</button>}
            </div>
          </div>))}</div>)}
      {open && <Project o={open} onClose={() => setOpen(null)} />}
    </Busy>
  );
}

function Project({ o, onClose }) {
  const notify = useToast();
  const { user } = useAuth();
  const [body, setBody] = useState('');
  const [kind, setKind] = useState('progress');
  const accepted = o.assignment_status === 'accepted';
  const { data, loading, reload } = useLoad(async () => {
    if (!accepted) return { updates: [], files: [] };
    const updates = must(await supabase.from('order_updates').select('*').eq('order_id', o.id).order('created_at'));
    const atts = must(await supabase.from('order_attachments').select('*').eq('order_id', o.id));
    return { updates, files: await Promise.all(atts.map(async (a) => ({ ...a, url: await signedUrl(a.path) }))) };
  }, [o.id]);
  async function post() {
    if (!body.trim()) return;
    try { must(await supabase.from('order_updates').insert({ order_id: o.id, author_id: user.id, kind, body: body.trim() })); setBody(''); notify('Update sent to the studio.'); reload(); }
    catch (e) { notify(e.message, 'error'); }
  }
  return (
    <Modal title={`Project ${o.reference}`} onClose={onClose} wide>
      <div className="pt-card"><h3>Requirements — {o.service?.name}</h3>
        <dl className="pt-kv">{Object.entries(o.answers || {}).filter(([, v]) => v !== '' && v != null && !(Array.isArray(v) && !v.length))
          .map(([k, v]) => <Fragment key={k}><dt>{k.replace(/([A-Z_])/g, ' $1').replace(/^./, (c) => c.toUpperCase())}</dt><dd>{show(v)}</dd></Fragment>)}</dl>
        {o.idea_board && <p className="pt-muted small">Idea Board attached: “{o.idea_board.title}” · {o.idea_board.element_count} elements</p>}</div>
      {accepted ? (
        <>
          {!loading && data.files.length > 0 && <div className="pt-card"><h3>Reference material</h3><div className="pt-grid">{data.files.map((a) =>
            <div className="pt-art" key={a.id}>{a.mime?.startsWith('image/') && a.url && <a href={a.url} target="_blank" rel="noreferrer"><img src={a.url} alt={a.name} /></a>}<div><span className="small">{a.name}</span></div></div>)}</div></div>}
          <div className="pt-card"><h3>Progress &amp; submissions</h3>
            <div className="pt-list">{data?.updates.map((u) => <div key={u.id} className="pt-msg"><div className="pt-muted small">{u.kind} · {fmtDate(u.created_at)}</div>{u.body}</div>)}</div>
            <Field label="Update type"><select value={kind} onChange={(e) => setKind(e.target.value)}><option value="progress">Progress update</option><option value="submission">Work submitted for review</option></select></Field>
            <textarea className="pt-input" rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Describe progress, or include a link to your finished work…" />
            <div><button className="pt-btn solid" onClick={post}>Send to studio</button></div></div>
        </>
      ) : <p className="pt-muted">Accept the assignment to see reference files and post updates.</p>}
    </Modal>
  );
}

function Portfolio() {
  const notify = useToast();
  const { user, profile } = useAuth();
  const [show, setShow] = useState(false);
  const { data, loading, error, reload } = useLoad(async () => {
    const [works, cats] = await Promise.all([
      supabase.from('artworks').select('*').eq('submitted_by', user.id).order('created_at', { ascending: false }),
      supabase.from('gallery_categories').select('id,name').eq('is_published', true).order('sort_order'),
    ]);
    return { works: await resolveArtworkImages(must(works)), cats: must(cats) };
  }, []);
  async function remove(a) {
    if (!window.confirm(`Delete “${a.title}”?`)) return;
    try { must(await supabase.from('artworks').delete().eq('id', a.id)); await deleteStoredFile(a.image_bucket || 'gallery', a.image_path); notify('Deleted.'); reload(); }
    catch (e) { notify(e.message, 'error'); }
  }
  return (
    <Busy loading={loading} error={error}>
      <div><button className="pt-btn solid" onClick={() => setShow(true)}>+ Upload artwork</button></div>
      <p className="pt-muted small">New uploads are reviewed by the studio before appearing on the public gallery.</p>
      {data?.works.length === 0 ? <p className="pt-muted">Your portfolio is empty.</p> : (
        <div className="pt-grid">{data?.works.map((a) => (
          <div className="pt-art" key={a.id}><img src={a.image_url} alt={a.title} /><div><b>{a.title}</b>
            {a.is_published ? <Badge tone="green">Published</Badge> : <Badge tone="grey">Awaiting approval</Badge>}
            {!a.is_published && <button className="pt-btn danger sm" onClick={() => remove(a)}>Delete</button>}</div></div>))}</div>)}
      {show && <UploadWork cats={data.cats} uid={user.id} name={profile.full_name || profile.email} onClose={() => setShow(false)} onDone={() => { setShow(false); reload(); }} />}
    </Busy>
  );
}

function UploadWork({ cats, uid, name, onClose, onDone }) {
  const notify = useToast();
  const [files, setFiles] = useState([]);
  const [f, setF] = useState({ title: '', description: '', category_id: '', medium: '', dimensions: '' });
  const [busy, setBusy] = useState(false);
  async function go() {
    if (!files.length) return notify('Choose an image.', 'error');
    setBusy(true);
    try {
      for (const file of files) {
        const up = await uploadPrivateImage('artist-artworks', file, `artists/${uid}/portfolio`);
        const ins = await supabase.from('artworks').insert({
          title: (files.length === 1 && f.title.trim()) || file.name.replace(/\.[^.]+$/, ''), description: f.description || null, category_id: f.category_id || null,
          medium: f.medium || null, dimensions: f.dimensions || null, image_url: up.url, image_path: up.path, image_bucket: 'artist-artworks',
          artist_id: uid, artist_name: name, submitted_by: uid, is_published: false, is_featured: false,
        });
        if (ins.error) { await deleteStoredFile('artist-artworks', up.path); throw new Error(ins.error.message); }
      }
      notify('Uploaded — awaiting studio approval.'); onDone();
    } catch (e) { notify(e.message, 'error'); } finally { setBusy(false); }
  }
  return (
    <Modal title="Upload artwork" onClose={onClose}>
      <ImagePicker files={files} onChange={setFiles} validate={validateImage} />
      <Field label="Title (single image)"><input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
      <Field label="Description"><textarea rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
      <Field label="Art form"><select value={f.category_id} onChange={(e) => setF({ ...f, category_id: e.target.value })}><option value="">Choose…</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
      <div className="pt-two"><Field label="Medium"><input value={f.medium} onChange={(e) => setF({ ...f, medium: e.target.value })} /></Field><Field label="Dimensions"><input value={f.dimensions} onChange={(e) => setF({ ...f, dimensions: e.target.value })} /></Field></div>
      <button className="pt-btn solid" disabled={busy} onClick={go}>{busy ? 'Uploading…' : 'Upload'}</button>
    </Modal>
  );
}

function ArtistProfile() {
  const notify = useToast();
  const { user } = useAuth();
  const { data, loading, error, reload } = useLoad(async () => must(await supabase.from('artist_profiles').select('*').eq('user_id', user.id).single()), []);
  const [f, setF] = useState(null);
  const [files, setFiles] = useState([]);
  const v = f || (data && { display_name: data.display_name, bio: data.bio || '', spec: (data.specialities || []).join(', ') });
  async function save() {
    try {
      const row = { display_name: v.display_name, bio: v.bio, specialities: v.spec.split(',').map((s) => s.trim()).filter(Boolean) };
      if (files[0]) row.photo_url = (await uploadImage('gallery', files[0], `artists/${user.id}/profile`)).url;
      must(await supabase.from('artist_profiles').update(row).eq('user_id', user.id)); notify('Profile saved.'); setFiles([]); setF(null); reload();
    } catch (e) { notify(e.message, 'error'); }
  }
  return (
    <Busy loading={loading} error={error}>
      {v && <div className="pt-card" style={{ maxWidth: 560 }}>
        {data.photo_url && <img src={data.photo_url} alt="" style={{ width: 96, height: 96, objectFit: 'cover', borderRadius: '50%' }} />}
        <Field label="Display name"><input value={v.display_name} onChange={(e) => setF({ ...v, display_name: e.target.value })} /></Field>
        <Field label="Biography"><textarea rows={5} value={v.bio} onChange={(e) => setF({ ...v, bio: e.target.value })} /></Field>
        <Field label="Specialities (comma separated)"><input value={v.spec} onChange={(e) => setF({ ...v, spec: e.target.value })} /></Field>
        <Field label="Profile photograph"><ImagePicker files={files} onChange={setFiles} multiple={false} validate={validateImage} /></Field>
        <p className="pt-muted small">Profile visibility on the public Artists page is controlled by the studio. Currently: {data.is_public ? 'public' : 'not yet public'}.</p>
        <div><button className="pt-btn solid" onClick={save}>Save profile</button></div></div>}
    </Busy>
  );
}

function Earnings() {
  const { user } = useAuth();
  const { data, loading, error } = useLoad(async () => ({
    orders: must(await supabase.from('artist_order_briefs').select('*').eq('assignment_status', 'accepted')),
    pays: must(await supabase.from('payments').select('*').eq('artist_id', user.id).eq('kind', 'artist_payout').order('paid_at', { ascending: false })),
  }), []);
  const rows = (data?.orders || []).map((o) => ({ o, fin: financeOf(o) }));
  const earned = rows.filter(({ o }) => ['confirmed', 'in_production', 'awaiting_approval', 'completed'].includes(o.status)).reduce((s, r) => s + r.fin.artistShare, 0);
  const pending = rows.filter(({ o }) => !['confirmed', 'in_production', 'awaiting_approval', 'completed', 'cancelled'].includes(o.status)).reduce((s, r) => s + r.fin.artistShare, 0);
  const paid = (data?.pays || []).reduce((s, p) => s + Number(p.amount), 0);
  return (
    <Busy loading={loading} error={error}>
      <div className="pt-stats">{[['Confirmed earnings', earned], ['Paid to you', paid], ['Still owed', Math.max(earned - paid, 0)], ['Proposed (unconfirmed)', pending]]
        .map(([l, v]) => <div className="pt-stat" key={l}><b style={{ fontSize: '1.5rem' }}>{money(v)}</b><span>{l}</span></div>)}</div>
      <div className="pt-card"><h3>Payment history</h3>
        {data?.pays.length === 0 && <p className="pt-muted">No payments recorded yet.</p>}
        <div className="pt-list">{data?.pays.map((p) => <div className="pt-item" key={p.id}><span>{p.method || 'Payment'}{p.note ? ` · ${p.note}` : ''}</span><b>{money(p.amount)} <span className="pt-muted small">{fmtDate(p.paid_at)}</span></b></div>)}</div></div>
    </Busy>
  );
}
