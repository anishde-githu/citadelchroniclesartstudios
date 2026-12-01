import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../services/supabase';
import { must, validateImage } from '../../services/api';
import { Badge, Busy, Field, ImagePicker, useLoad, useToast } from '../../components/ui';

const MAX_APPLICATION_IMAGES = 8;

export default function ArtistApplication() {
  const { user, profile } = useAuth();
  const notify = useToast();
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [formOverride, setFormOverride] = useState(null);
  const { data, loading, error, reload } = useLoad(async () => {
    const application = must(await supabase.from('artist_applications').select('*').eq('user_id', user.id).maybeSingle());
    if (!application) return { application: null, attachments: [] };
    const attachments = must(await supabase.from('artist_application_attachments').select('*').eq('user_id', user.id).order('created_at'));
    const withUrls = await Promise.all(attachments.map(async (attachment) => {
      const { data: signed, error: signedError } = await supabase.storage.from('artist-applications').createSignedUrl(attachment.path, 3600);
      if (signedError) throw new Error(`Unable to load portfolio image: ${signedError.message}`);
      return { ...attachment, url: signed.signedUrl };
    }));
    return { application, attachments: withUrls };
  }, [user.id]);

  const application = data?.application;
  const formValues = {
    bio: application?.bio || '',
    specialities: (application?.specialities || []).join(', '),
    portfolioUrl: application?.portfolio_url || '',
  };
  const form = { ...formValues, ...(formOverride || {}) };

  async function saveApplication() {
    if (!form?.bio.trim()) return notify('Add a short biography.', 'error');
    const specialities = form.specialities.split(',').map((value) => value.trim()).filter(Boolean);
    if (!specialities.length) return notify('Add at least one speciality.', 'error');
    const portfolioUrl = form.portfolioUrl.trim();
    if (portfolioUrl && !/^https?:\/\//i.test(portfolioUrl)) return notify('Portfolio links must start with http:// or https://.', 'error');
    if ((data?.attachments.length || 0) + files.length > MAX_APPLICATION_IMAGES) {
      return notify(`You can attach up to ${MAX_APPLICATION_IMAGES} portfolio images.`, 'error');
    }
    const invalid = files.map(validateImage).find(Boolean);
    if (invalid) return notify(invalid, 'error');

    setBusy(true);
    try {
      const values = {
        bio: form.bio.trim(),
        specialities,
        portfolio_url: portfolioUrl || null,
      };
      if (application) {
        const update = application.status === 'information_requested'
          ? { ...values, status: 'pending' }
          : values;
        must(await supabase.from('artist_applications').update(update).eq('user_id', user.id));
      } else {
        const inserted = await supabase.from('artist_applications').insert({ ...values, user_id: user.id, status: 'pending' });
        if (inserted.error?.code === '23505') {
          must(await supabase.from('artist_applications').update(values).eq('user_id', user.id));
        } else {
          must(inserted);
        }
      }

      for (const file of files) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const path = `artist-applications/${user.id}/${crypto.randomUUID()}-${safeName}`;
        const uploaded = await supabase.storage.from('artist-applications').upload(path, file, {
          cacheControl: '3600',
          contentType: file.type,
        });
        if (uploaded.error) throw new Error(uploaded.error.message);
        const inserted = await supabase.from('artist_application_attachments').insert({
          user_id: user.id,
          path,
          name: file.name,
          mime: file.type,
          size_bytes: file.size,
        });
        if (inserted.error) {
          const removed = await supabase.storage.from('artist-applications').remove([path]);
          const cleanup = removed.error ? ` Cleanup also failed: ${removed.error.message}` : '';
          throw new Error(`${inserted.error.message}${cleanup}`);
        }
      }

      setFiles([]);
      setFormOverride(null);
      notify(application?.status === 'information_requested' ? 'Updated application sent for review.' : 'Application saved.');
      reload();
    } catch (saveError) {
      notify(saveError.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Busy loading={loading} error={error}>
      {data && (
        <section className="pt-card" style={{ maxWidth: 760 }}>
          <div className="pt-row">
            <div><h2>Artist application</h2><p className="pt-muted">Share your practice and portfolio with the studio.</p></div>
            {application && <Badge tone={application.status === 'approved' ? 'green' : application.status === 'rejected' ? 'red' : 'gold'}>
              {application.status.replace(/_/g, ' ')}
            </Badge>}
          </div>

          {application?.status === 'approved' ? (
            <div><p>Your application is approved. Your public artist profile is available now.</p><Link className="pt-btn solid" to="/artist">Open artist dashboard</Link></div>
          ) : application?.status === 'rejected' ? (
            <div><p>Your application was not approved.</p>{application.review_notes && <p className="pt-muted">{application.review_notes}</p>}</div>
          ) : (
            <>
              {application?.status === 'information_requested' && (
                <div className="pt-card"><h3>Additional information requested</h3><p>{application.review_notes}</p></div>
              )}
              {application?.status === 'pending' && <p className="pt-muted">Your application is being reviewed. You can update your details or add portfolio images while it is pending.</p>}
              <Field label="Biography"><textarea rows={5} value={form.bio} onChange={(event) => setFormOverride({ ...form, bio: event.target.value })} /></Field>
              <Field label="Specialities (comma separated)"><input value={form.specialities} onChange={(event) => setFormOverride({ ...form, specialities: event.target.value })} placeholder="Painting, portraiture, photography" /></Field>
              <Field label="Portfolio link (optional)"><input type="url" value={form.portfolioUrl} onChange={(event) => setFormOverride({ ...form, portfolioUrl: event.target.value })} placeholder="https://" /></Field>

              {data.attachments.length > 0 && (
                <div><p className="pt-muted">Portfolio images already submitted</p>
                  <div className="pt-grid">{data.attachments.map((attachment) => (
                    <a className="pt-art" href={attachment.url} key={attachment.id} target="_blank" rel="noreferrer">
                      <img src={attachment.url} alt={attachment.name} loading="lazy" />
                      <div><b>{attachment.name}</b></div>
                    </a>))}</div>
                </div>
              )}

              <Field label={`Portfolio images (up to ${MAX_APPLICATION_IMAGES}, 10 MB each)`}>
                <ImagePicker files={files} onChange={setFiles} validate={validateImage} />
              </Field>
              <div><button className="pt-btn solid" disabled={busy} onClick={saveApplication}>
                {busy ? 'Saving application…' : application?.status === 'information_requested' ? 'Resubmit application' : application ? 'Save application' : 'Submit application'}
              </button></div>
            </>
          )}
          <p className="pt-muted small">Signed in as {profile.email}</p>
        </section>
      )}
    </Busy>
  );
}
