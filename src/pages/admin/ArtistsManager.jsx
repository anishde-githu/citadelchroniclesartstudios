import { useState } from 'react';
import { supabase } from '../../services/supabase';
import { fmtDate, money, must, resolveArtworkImages, uploadImage, validateImage, financeOf } from '../../services/api';
import { Badge, Busy, Field, ImagePicker, Modal, useLoad, useToast } from '../../components/ui';

export default function ArtistsManager() {
  const notify = useToast();
  const [edit, setEdit] = useState(null);
  const [view, setView] = useState(null);
  const [review, setReview] = useState(null);
  const { data, loading, error, reload } = useLoad(async () => {
    const apps = must(await supabase.from('artist_applications').select('*').in('status', ['pending', 'information_requested']).order('created_at'));
    const userIds = apps.map((a) => a.user_id);
    const people = userIds.length
      ? must(await supabase.from('profiles').select('id,full_name,email,status').in('id', userIds))
      : [];
    const attachmentRows = userIds.length
      ? must(await supabase.from('artist_application_attachments').select('*').in('user_id', userIds).order('created_at'))
      : [];
    const attachments = await Promise.all(attachmentRows.map(async (attachment) => {
      const { data: signed, error: signedError } = await supabase.storage.from('artist-applications').createSignedUrl(attachment.path, 3600);
      if (signedError) throw new Error(`Unable to load applicant portfolio image: ${signedError.message}`);
      return { ...attachment, url: signed.signedUrl };
    }));
    const artists = must(await supabase.from('artist_profiles').select('*').order('sort_order').order('created_at'));
    const profs = must(await supabase.from('profiles').select('id,email,status').eq('role', 'artist'));
    return {
      apps: apps.map((a) => ({
        ...a,
        person: people.find((p) => p.id === a.user_id),
        attachments: attachments.filter((attachment) => attachment.user_id === a.user_id),
      })),
      artists: artists.map((a) => ({ ...a, account: profs.find((p) => p.id === a.user_id) })),
    };
  }, []);

  async function decide(a, action, notes) {
    const label = action === 'approve' ? 'Approve' : 'Reject';
    if (action !== 'request_information' && !window.confirm(`${label} ${a.person?.full_name || a.person?.email}?`)) return false;
    try {
      must(await supabase.rpc('review_artist_application', {
        p_user: a.user_id,
        p_action: action,
        p_notes: notes || null,
      }));
      notify(action === 'approve' ? 'Artist approved and published.' : action === 'reject' ? 'Application rejected.' : 'Information request sent.');
      reload();
      return true;
    } catch (e) {
      notify(e.message, 'error');
      return false;
    }
  }
  async function patch(a, values, ok) {
    try { must(await supabase.from('artist_profiles').update(values).eq('user_id', a.user_id)); notify(ok); reload(); }
    catch (e) { notify(e.message, 'error'); }
  }
  async function suspend(a) {
    const next = a.account?.status === 'suspended' ? 'active' : 'suspended';
    if (!window.confirm(`${next === 'suspended' ? 'Suspend' : 'Reactivate'} this artist account?`)) return;
    try {
      must(await supabase.from('profiles').update({ status: next }).eq('id', a.user_id));
      notify(`Account ${next}.`); reload();
    } catch (e) { notify(e.message, 'error'); }
  }

  return (
    <>
      <div><p className="pt-eyebrow">People</p><h1>Artists</h1></div>
      <Busy loading={loading} error={error}>
        <div className="pt-card">
          <h3>Applications awaiting review ({data?.apps.length || 0})</h3>
          {data?.apps.length === 0 && <p className="pt-muted">No applications waiting.</p>}
          <div className="pt-list">{data?.apps.map((a) => (
            <div className="pt-item" key={a.id}>
              <div><b>{a.person?.full_name || a.person?.email}</b> <span className="pt-muted small">{a.person?.email} · applied {fmtDate(a.created_at)}</span>
                <div className="small">{(a.specialities || []).join(', ')}</div>
                <div><Badge tone={a.status === 'information_requested' ? 'gold' : 'grey'}>{a.status.replace(/_/g, ' ')}</Badge></div>
              </div>
              <div className="pt-actions"><button className="pt-btn solid sm" onClick={() => setReview(a)}>Review application</button></div>
            </div>))}</div>
        </div>

        <div className="pt-card">
          <h3>Approved artists ({data?.artists.length || 0})</h3>
          {data?.artists.length === 0 && <p className="pt-muted">No approved artists yet.</p>}
          <div className="pt-list">{data?.artists.map((a) => (
            <div className="pt-item" key={a.user_id}>
              <div className="pt-row" style={{ justifyContent: 'flex-start' }}>
                {a.photo_url ? <img src={a.photo_url} alt="" style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: '50%' }} /> : <div className="pt-cat-ph" style={{ borderRadius: '50%' }} />}
                <div><b>{a.display_name}</b> <span className="pt-muted small">{a.account?.email}</span>
                  <div className="small">{(a.specialities || []).join(', ')}</div>
                  <div>{a.is_public ? <Badge tone="green">Public</Badge> : <Badge tone="grey">Hidden</Badge>} {a.is_featured && <Badge>Featured</Badge>} {a.account?.status === 'suspended' && <Badge tone="red">Suspended</Badge>}</div></div>
              </div>
              <div className="pt-actions">
                <button className="pt-btn ghost sm" onClick={() => setView(a)}>Portfolio &amp; earnings</button>
                <button className="pt-btn ghost sm" onClick={() => setEdit(a)}>Edit</button>
                <button className="pt-btn ghost sm" onClick={() => patch(a, { is_public: !a.is_public }, a.is_public ? 'Hidden from site.' : 'Now public.')}>{a.is_public ? 'Hide' : 'Publish'}</button>
                <button className="pt-btn ghost sm" onClick={() => patch(a, { is_featured: !a.is_featured }, a.is_featured ? 'Unfeatured.' : 'Featured.')}>{a.is_featured ? 'Unfeature' : 'Feature'}</button>
                <button className="pt-btn danger sm" onClick={() => suspend(a)}>{a.account?.status === 'suspended' ? 'Reactivate' : 'Suspend'}</button>
              </div>
            </div>))}</div>
        </div>
      </Busy>
      {edit && <EditArtist a={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />}
      {view && <ArtistDetail a={view} onClose={() => setView(null)} />}
      {review && <ApplicationReview a={review} onClose={() => setReview(null)} onDecide={decide} />}
    </>
  );
}

function ApplicationReview({ a, onClose, onDecide }) {
  const notify = useToast();
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const portfolioUrl = /^https?:\/\//i.test(a.portfolio_url || '') ? a.portfolio_url : null;

  async function submit(action) {
    if (action === 'request_information' && !notes.trim()) {
      notify('Write what additional information is needed.', 'error');
      return;
    }
    setBusy(true);
    try {
      if (await onDecide(a, action, notes.trim())) onClose();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={`Review ${a.person?.full_name || a.person?.email || 'artist application'}`} onClose={onClose} wide>
      <div className="pt-card">
        <p><b>Applicant:</b> {a.person?.full_name || '—'} · {a.person?.email || '—'}</p>
        <p><b>Specialities:</b> {(a.specialities || []).join(', ') || '—'}</p>
        <p><b>Biography:</b> {a.bio || '—'}</p>
        {a.portfolio_url && <p><b>Portfolio:</b> {portfolioUrl
          ? <a href={portfolioUrl} target="_blank" rel="noreferrer">{portfolioUrl}</a>
          : <span className="pt-error">Link must use http:// or https://</span>}</p>}
        {a.review_notes && <p><b>Previous review note:</b> {a.review_notes}</p>}
      </div>
      <section>
        <h3>Portfolio images</h3>
        {a.attachments.length === 0
          ? <p className="pt-muted">No portfolio images uploaded.</p>
          : <div className="pt-grid">{a.attachments.map((attachment) => (
            <a className="pt-art" href={attachment.url} key={attachment.id} target="_blank" rel="noreferrer">
              <img src={attachment.url} alt={attachment.name} loading="lazy" />
              <div><b>{attachment.name}</b></div>
            </a>))}</div>}
      </section>
      <Field label="Reason for rejection or information requested"><textarea rows={4} maxLength={2000} value={notes} onChange={(event) => setNotes(event.target.value)} /></Field>
      <div className="pt-actions">
        {a.status !== 'information_requested' && <button className="pt-btn ghost" disabled={busy} onClick={() => submit('request_information')}>Request information</button>}
        <button className="pt-btn danger" disabled={busy} onClick={() => submit('reject')}>Reject</button>
        <button className="pt-btn solid" disabled={busy} onClick={() => submit('approve')}>Approve &amp; publish</button>
      </div>
    </Modal>
  );
}

function EditArtist({ a, onClose, onSaved }) {
  const notify = useToast();
  const [f, setF] = useState({ name: a.display_name, bio: a.bio || '', spec: (a.specialities || []).join(', '), order: a.sort_order });
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    try {
      const values = { display_name: f.name, bio: f.bio, sort_order: Number(f.order) || 0, specialities: f.spec.split(',').map((s) => s.trim()).filter(Boolean) };
      if (files[0]) values.photo_url = (await uploadImage('gallery', files[0], `artists/${a.user_id}/profile`)).url;
      must(await supabase.from('artist_profiles').update(values).eq('user_id', a.user_id));
      notify('Artist saved.'); onSaved();
    } catch (e) { notify(e.message, 'error'); } finally { setBusy(false); }
  }
  return (
    <Modal title={`Edit ${a.display_name}`} onClose={onClose}>
      <Field label="Display name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
      <Field label="Biography"><textarea rows={5} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} /></Field>
      <Field label="Specialities (comma separated)"><input value={f.spec} onChange={(e) => setF({ ...f, spec: e.target.value })} /></Field>
      <Field label="Display order"><input type="number" value={f.order} onChange={(e) => setF({ ...f, order: e.target.value })} /></Field>
      <Field label="Profile photograph"><ImagePicker files={files} onChange={setFiles} multiple={false} validate={validateImage} /></Field>
      <button className="pt-btn solid" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save'}</button>
    </Modal>
  );
}

function ArtistDetail({ a, onClose }) {
  const { data, loading, error } = useLoad(async () => {
    const works = await resolveArtworkImages(must(await supabase.from('artworks').select('id,title,image_url,image_path,image_bucket,is_published').eq('submitted_by', a.user_id).order('created_at', { ascending: false })));
    const orders = must(await supabase.from('orders').select('id,reference,status,quotation_amount,artist_pct,assignment_status').eq('assigned_artist_id', a.user_id));
    const pays = must(await supabase.from('payments').select('*').eq('artist_id', a.user_id).eq('kind', 'artist_payout'));
    return { works, orders, pays };
  }, [a.user_id]);
  const share = (data?.orders || []).filter((o) => ['confirmed', 'in_production', 'awaiting_approval', 'completed'].includes(o.status))
    .reduce((s, o) => s + financeOf(o).artistShare, 0);
  const paid = (data?.pays || []).reduce((s, p) => s + Number(p.amount), 0);
  return (
    <Modal title={`${a.display_name} — portfolio & earnings`} onClose={onClose} wide>
      <Busy loading={loading} error={error}>
        <div className="pt-stats">
          {[['Projects', data?.orders.length], ['Completed', data?.orders.filter((o) => o.status === 'completed').length], ['Earned (confirmed)', money(share)], ['Paid out', money(paid)], ['Owed', money(Math.max(share - paid, 0))]]
            .map(([l, v]) => <div className="pt-stat" key={l}><b style={{ fontSize: '1.5rem' }}>{v}</b><span>{l}</span></div>)}
        </div>
        <h3>Project history</h3>
        {data?.orders.length === 0 && <p className="pt-muted">No assignments yet.</p>}
        <div className="pt-list">{data?.orders.map((o) => <div className="pt-item" key={o.id}><b>{o.reference}</b><span className="pt-muted small">{o.status} · {o.assignment_status}</span></div>)}</div>
        <h3>Portfolio</h3>
        {data?.works.length === 0 && <p className="pt-muted">No uploads yet. Publish artist uploads from Gallery &amp; Collections.</p>}
        <div className="pt-grid">{data?.works.map((w) => <div className="pt-art" key={w.id}><img src={w.image_url} alt={w.title} /><div><b>{w.title}</b>{w.is_published ? <Badge tone="green">Published</Badge> : <Badge tone="grey">Awaiting approval</Badge>}</div></div>)}</div>
      </Busy>
    </Modal>
  );
}
