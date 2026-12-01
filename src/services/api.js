import { supabase } from './supabase';

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const MAX_IMAGE_MB = 10;

export const slugify = (s) =>
  String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || `item-${Date.now()}`;

export function validateImage(file) {
  if (!IMAGE_TYPES.includes(file.type)) return `${file.name}: only JPG, PNG, WebP or GIF images are allowed.`;
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return `${file.name}: larger than ${MAX_IMAGE_MB} MB.`;
  return null;
}

/** Throws on Supabase errors so callers can use try/catch + toast. */
export function must({ data, error }) {
  if (error) throw new Error(error.message || 'Request failed');
  return data;
}

/** Upload one image to a public bucket. Returns { url, path }. */
export async function uploadImage(bucket, file, folder = 'misc') {
  const problem = validateImage(file);
  if (problem) throw new Error(problem);
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { cacheControl: '31536000', contentType: file.type });
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return { url: data.publicUrl, path };
}

export async function uploadPrivateImage(bucket, file, folder = 'misc') {
  const problem = validateImage(file);
  if (problem) throw new Error(problem);
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { cacheControl: '31536000', contentType: file.type });
  if (error) throw new Error(error.message);
  return { url: path, path };
}

export async function resolveArtworkImages(artworks) {
  return Promise.all(artworks.map(async (artwork) => {
    if (artwork.image_bucket !== 'artist-artworks') return artwork;
    if (!artwork.image_path) throw new Error(`Artwork ${artwork.id} is missing its private image path.`);
    const { data, error } = await supabase.storage.from('artist-artworks').createSignedUrl(artwork.image_path, 3600);
    if (error) throw new Error(`Unable to load artwork image: ${error.message}`);
    return { ...artwork, image_url: data.signedUrl };
  }));
}

export async function deleteStoredFile(bucket, path) {
  if (!path) return;
  await supabase.storage.from(bucket).remove([path]);
}

export async function signedUrl(path, bucket = 'references') {
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 3600);
  return error ? null : data.signedUrl;
}

export const money = (n) =>
  n == null || n === '' ? '—' : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(n));

export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');

export const ORDER_STATUSES = [
  ['pending_studio_review', 'Pending review'],
  ['in_review', 'In review'],
  ['quoted', 'Quoted'],
  ['confirmed', 'Confirmed'],
  ['in_production', 'In production'],
  ['awaiting_approval', 'Awaiting approval'],
  ['completed', 'Completed'],
  ['cancelled', 'Cancelled'],
];
export const statusLabel = (s) => (ORDER_STATUSES.find(([k]) => k === s) || [, s])[1];

/** Finance maths. Quotation ≠ confirmed revenue ≠ received payment. */
export function financeOf(order, payments = []) {
  const quote = Number(order.quotation_amount) || 0;
  const confirmed = ['confirmed', 'in_production', 'awaiting_approval', 'completed'].includes(order.status);
  const received = payments.filter((p) => p.kind === 'payment_in').reduce((a, p) => a + Number(p.amount), 0);
  const paidOut = payments.filter((p) => p.kind === 'artist_payout').reduce((a, p) => a + Number(p.amount), 0);
  const artistShare = (quote * Number(order.artist_pct)) / 100;
  return {
    quote, confirmedRevenue: confirmed ? quote : 0, received, outstanding: Math.max(quote - received, 0),
    artistShare, studioShare: quote - artistShare, paidOut, artistOwed: Math.max(artistShare - paidOut, 0),
  };
}

/**
 * Send a finished commission to the database + private storage.
 * Guests and signed-in customers both use this. Throws on failure.
 */
export async function submitCommissionRemote(payload, references = [], ideaBoard = null) {
  const { data: sess } = await supabase.auth.getSession();
  const uid = sess?.session?.user?.id || null;
  const id = crypto.randomUUID();

  const { data: rule } = await supabase.from('commission_rules').select('studio_pct,artist_pct').eq('is_default', true).maybeSingle();

  const idea = payload.idea_board_attachment
    ? { ...payload.idea_board_attachment, preview_data_url: null }
    : null;

  const row = {
    id, reference: payload.order_reference, customer_id: uid, status: 'pending_studio_review',
    service: payload.service, answers: payload.questionnaire_responses, customer: payload.customer, idea_board: idea,
    ...(rule ? { studio_pct: rule.studio_pct, artist_pct: rule.artist_pct } : {}),
  };
  // Strip large inline binaries from the stored JSON — files go to Storage below.
  row.answers = JSON.parse(JSON.stringify(row.answers || {}));
  const ins = await supabase.from('orders').insert(row);
  if (ins.error) throw new Error(ins.error.message);

  const toBlob = async (dataUrl) => (await fetch(dataUrl)).blob();
  const upload = async (blobOrFile, name, kind, mime, note) => {
    const safe = name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `orders/${payload.order_reference}/${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${safe}`;
    const up = await supabase.storage.from('references').upload(path, blobOrFile, { contentType: mime || 'application/octet-stream' });
    if (up.error) throw new Error(up.error.message);
    const at = await supabase.from('order_attachments').insert({
      order_id: id, path, name, mime, size_bytes: blobOrFile.size, note: note || null, kind,
    });
    if (at.error) throw new Error(at.error.message);
  };

  for (const f of references) {
    if (!f.dataUrl) continue; // too large for the draft; metadata only
    await upload(await toBlob(f.dataUrl), f.name || 'reference', 'reference', f.type, f.note);
  }
  const preview = ideaBoard?.previewDataUrl;
  if (preview) await upload(await toBlob(preview), 'idea-board-preview.png', 'ideaboard', 'image/png', ideaBoard?.title);
  return { id };
}

/* ---------- media library (public 'site' bucket + `media` table) ---------- */
export async function uploadMedia(file, category = 'general') {
  const up = await uploadImage('site', file, category);
  const { data: s } = await supabase.auth.getSession();
  const { error } = await supabase.from('media').insert({
    bucket: 'site', path: up.path, url: up.url, name: file.name, mime: file.type, size_bytes: file.size, category, uploaded_by: s?.session?.user?.id || null,
  });
  if (error) { await deleteStoredFile('site', up.path); throw new Error(error.message); }
  return up;
}
export async function deleteMedia(m) {
  const { error } = await supabase.from('media').delete().eq('id', m.id);
  if (error) throw new Error(error.message);
  await deleteStoredFile(m.bucket || 'site', m.path);
}
