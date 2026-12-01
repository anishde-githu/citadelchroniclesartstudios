-- Add portfolio submissions, information requests, and database-enforced public visibility.

alter table public.artworks
  add column if not exists image_bucket text;

alter table public.artworks
  drop constraint if exists artworks_image_bucket_check;

alter table public.artworks
  add constraint artworks_image_bucket_check
  check (image_bucket is null or image_bucket in ('gallery', 'artist-artworks'));

alter table public.artist_applications
  drop constraint if exists artist_applications_status_check;

alter table public.artist_applications
  add constraint artist_applications_status_check
  check (status in ('pending', 'information_requested', 'approved', 'rejected'));

alter table public.artist_applications
  add column if not exists review_notes text,
  add column if not exists reviewed_at timestamptz;

drop policy if exists app_own_update on public.artist_applications;
create policy app_own_update on public.artist_applications for update
  using (user_id = auth.uid() and status in ('pending', 'information_requested'))
  with check (user_id = auth.uid() and status in ('pending', 'information_requested'));

create or replace function public.guard_artist_application_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.is_admin() then
    return new;
  end if;

  if auth.uid() is distinct from old.user_id
     or old.status not in ('pending', 'information_requested')
     or new.id is distinct from old.id
     or new.user_id is distinct from old.user_id
     or new.created_at is distinct from old.created_at
     or new.review_notes is distinct from old.review_notes
     or new.reviewed_at is distinct from old.reviewed_at then
    raise exception 'Application is not editable by this account';
  end if;

  if (old.status = 'pending' and new.status is distinct from old.status)
     or (old.status = 'information_requested' and new.status not in ('information_requested', 'pending')) then
    raise exception 'Only an information-requested application can be resubmitted';
  end if;

  return new;
end $$;

drop trigger if exists guard_artist_application_update on public.artist_applications;
create trigger guard_artist_application_update before update on public.artist_applications
  for each row execute function public.guard_artist_application_update();

create table if not exists public.artist_application_attachments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.artist_applications(user_id) on delete cascade,
  path text not null unique,
  name text not null,
  mime text not null check (mime in ('image/jpeg', 'image/png', 'image/webp', 'image/gif')),
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 10485760),
  created_at timestamptz not null default now()
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'artist-applications',
  'artist-applications',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'artist-artworks',
  'artist-artworks',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

alter table public.artist_application_attachments enable row level security;
drop policy if exists aaa_admin on public.artist_application_attachments;
drop policy if exists aaa_own_select on public.artist_application_attachments;
drop policy if exists aaa_own_insert on public.artist_application_attachments;
drop policy if exists aaa_own_delete on public.artist_application_attachments;
create policy aaa_admin on public.artist_application_attachments for all
  using (public.is_admin()) with check (public.is_admin());
create policy aaa_own_select on public.artist_application_attachments for select
  using (user_id = auth.uid());
create policy aaa_own_insert on public.artist_application_attachments for insert
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.artist_applications a
      where a.user_id = auth.uid() and a.status in ('pending', 'information_requested')
    )
    and path like 'artist-applications/' || auth.uid()::text || '/%'
  );
create policy aaa_own_delete on public.artist_application_attachments for delete
  using (
    user_id = auth.uid()
    and exists (
      select 1 from public.artist_applications a
      where a.user_id = auth.uid() and a.status in ('pending', 'information_requested')
    )
  );

drop policy if exists st_artist_application_insert on storage.objects;
drop policy if exists st_artist_application_read on storage.objects;
drop policy if exists st_artist_application_delete on storage.objects;
create policy st_artist_application_insert on storage.objects for insert to authenticated
  with check (
    bucket_id = 'artist-applications'
    and name like 'artist-applications/' || auth.uid()::text || '/%'
    and exists (
      select 1 from public.artist_applications a
      where a.user_id = auth.uid() and a.status in ('pending', 'information_requested')
    )
  );
create policy st_artist_application_read on storage.objects for select
  using (
    bucket_id = 'artist-applications'
    and exists (
      select 1 from public.artist_application_attachments a
      where a.path = name and (a.user_id = auth.uid() or public.is_admin())
    )
  );
create policy st_artist_application_delete on storage.objects for delete to authenticated
  using (
    bucket_id = 'artist-applications'
    and exists (
      select 1 from public.artist_application_attachments a
      join public.artist_applications app on app.user_id = a.user_id
      where a.path = name and a.user_id = auth.uid()
        and app.status in ('pending', 'information_requested')
    )
  );

create or replace function public.is_approved_artist(p_user uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from public.profiles p
    join public.artist_applications a on a.user_id = p.id
    where p.id = p_user and p.role = 'artist' and p.status = 'active'
      and a.status = 'approved'
  )
$$;
revoke all on function public.is_approved_artist(uuid) from public;
grant execute on function public.is_approved_artist(uuid) to anon, authenticated;

create or replace function public.is_public_artist(p_user uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_approved_artist(p_user) and exists (
    select 1 from public.artist_profiles ap where ap.user_id = p_user and ap.is_public
  )
$$;
revoke all on function public.is_public_artist(uuid) from public;
grant execute on function public.is_public_artist(uuid) to anon, authenticated;

drop policy if exists st_admin_write on storage.objects;
create policy st_admin_write on storage.objects for all
  using (bucket_id in ('gallery', 'site', 'references', 'artist-artworks') and public.is_admin())
  with check (bucket_id in ('gallery', 'site', 'references', 'artist-artworks') and public.is_admin());

drop policy if exists st_artist_write on storage.objects;
drop policy if exists st_artist_work_insert on storage.objects;
drop policy if exists st_artist_work_read on storage.objects;
drop policy if exists st_artist_work_delete on storage.objects;
drop policy if exists st_artist_legacy_work_delete on storage.objects;
create policy st_artist_write on storage.objects for insert to authenticated
  with check (
    bucket_id = 'gallery'
    and public.is_public_artist(auth.uid())
    and name like 'artists/' || auth.uid()::text || '/profile/%'
  );
create policy st_artist_work_insert on storage.objects for insert to authenticated
  with check (
    bucket_id = 'artist-artworks'
    and public.is_approved_artist(auth.uid())
    and name like 'artists/' || auth.uid()::text || '/portfolio/%'
  );
create policy st_artist_work_read on storage.objects for select
  using (
    bucket_id = 'artist-artworks'
    and exists (
      select 1 from public.artworks w
      where w.image_bucket = 'artist-artworks' and w.image_path = name
        and (
          (w.is_published and public.is_public_artist(coalesce(w.artist_id, w.submitted_by)))
          or (w.submitted_by = auth.uid() and public.is_approved_artist(auth.uid()))
        )
    )
  );
create policy st_artist_work_delete on storage.objects for delete to authenticated
  using (
    bucket_id = 'artist-artworks'
    and public.is_approved_artist(auth.uid())
    and name like 'artists/' || auth.uid()::text || '/portfolio/%'
  );
create policy st_artist_legacy_work_delete on storage.objects for delete to authenticated
  using (
    bucket_id = 'gallery'
    and public.is_approved_artist(auth.uid())
    and name like 'artists/' || auth.uid()::text || '/portfolio/%'
  );

drop policy if exists ap_public_read on public.artist_profiles;
create policy ap_public_read on public.artist_profiles for select
  using (is_public and public.is_public_artist(user_id));

drop policy if exists aw_public on public.artworks;
create policy aw_public on public.artworks for select
  using (
    is_published
    and (
      coalesce(artist_id, submitted_by) is null
      or public.is_public_artist(coalesce(artist_id, submitted_by))
    )
  );

create or replace function public.review_artist_application(
  p_user uuid,
  p_action text,
  p_notes text default null
) returns void
language plpgsql security definer set search_path = public as $$
declare
  a public.artist_applications;
  p public.profiles;
  display_name text;
begin
  if not public.is_admin() then
    raise exception 'Not authorised';
  end if;
  if p_action is null or p_action not in ('approve', 'reject', 'request_information') then
    raise exception 'Invalid application action';
  end if;
  if length(trim(coalesce(p_notes, ''))) > 2000 then
    raise exception 'Review notes must be 2000 characters or fewer';
  end if;
  if p_action = 'request_information' and trim(coalesce(p_notes, '')) = '' then
    raise exception 'Add a message explaining what information is needed';
  end if;

  select * into a from public.artist_applications where user_id = p_user for update;
  if a.id is null then
    raise exception 'No application found';
  end if;
  if a.status not in ('pending', 'information_requested') then
    raise exception 'Application has already been decided';
  end if;

  if p_action = 'request_information' then
    if a.status <> 'pending' then
      raise exception 'The application is already awaiting more information';
    end if;
    update public.artist_applications
      set status = 'information_requested', review_notes = trim(p_notes), reviewed_at = now()
      where user_id = p_user;
    return;
  end if;

  if p_action = 'reject' then
    update public.artist_applications
      set status = 'rejected', review_notes = nullif(trim(coalesce(p_notes, '')), ''), reviewed_at = now()
      where user_id = p_user;
    return;
  end if;

  select * into p from public.profiles where id = p_user for update;
  if p.id is null then
    raise exception 'Applicant account was not found';
  end if;
  if p.status <> 'active' then
    raise exception 'Reactivate this account before approving the application';
  end if;

  update public.artist_applications
    set status = 'approved', review_notes = null, reviewed_at = now()
    where user_id = p_user;
  update public.profiles set role = 'artist' where id = p_user;
  display_name := coalesce(nullif(trim(p.full_name), ''), p.email);
  insert into public.artist_profiles (user_id, display_name, bio, specialities, is_public)
    values (p_user, display_name, a.bio, coalesce(a.specialities, '{}'), true)
    on conflict (user_id) do update set
      display_name = coalesce(nullif(public.artist_profiles.display_name, ''), excluded.display_name),
      bio = excluded.bio,
      specialities = excluded.specialities,
      is_public = true;
end $$;
revoke all on function public.review_artist_application(uuid, text, text) from public, anon, authenticated;
grant execute on function public.review_artist_application(uuid, text, text) to authenticated;

create or replace function public.approve_artist(p_user uuid, p_approve boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.review_artist_application(
    p_user,
    case when p_approve then 'approve' else 'reject' end,
    null
  );
end $$;
revoke all on function public.approve_artist(uuid, boolean) from public, anon, authenticated;
grant execute on function public.approve_artist(uuid, boolean) to authenticated;

create or replace function public.trg_artist_application_state_notify() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    if new.status = 'information_requested' then
      perform public.notify_user(new.user_id, 'More information requested', new.review_notes, '/account');
    elsif new.status = 'approved' then
      perform public.notify_user(new.user_id, 'Artist application approved', 'Your artist profile is now public.', '/artist');
    elsif new.status = 'rejected' then
      perform public.notify_user(new.user_id, 'Artist application update', coalesce(new.review_notes, 'Your application was not approved.'), '/account');
    elsif new.status = 'pending' then
      perform public.notify_admins('Artist application resubmitted', null, '/admin/artists');
    end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_artist_application_state_notify on public.artist_applications;
create trigger trg_artist_application_state_notify after update on public.artist_applications
  for each row execute function public.trg_artist_application_state_notify();
