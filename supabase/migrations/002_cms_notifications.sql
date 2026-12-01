-- =====================================================================
-- Update 2 — content manager, media library, notifications, admin roles.
-- Run AFTER 001_schema.sql. Safe to re-run.
-- =====================================================================

-- legacy id of artworks migrated from the old hardcoded Collections page
alter table public.artworks add column if not exists legacy_key text;
create unique index if not exists artworks_legacy_key_uq on public.artworks (legacy_key) where legacy_key is not null;

-- ---------- drafts for the Website Content Manager (never public) ----------
create table if not exists public.site_drafts (
  key text primary key, value jsonb not null default '{}', updated_at timestamptz not null default now()
);
alter table public.site_drafts enable row level security;
drop policy if exists sd_admin on public.site_drafts;
create policy sd_admin on public.site_drafts for all using (public.is_admin()) with check (public.is_admin());

-- ---------- media library (metadata for files in the public 'site' bucket) ----------
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  bucket text not null default 'site', path text not null, url text not null,
  name text, mime text, size_bytes bigint, category text not null default 'general',
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.media enable row level security;
drop policy if exists media_admin on public.media;
create policy media_admin on public.media for all using (public.is_admin()) with check (public.is_admin());

-- ---------- notifications ----------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  for_admins boolean not null default false,
  title text not null, body text, link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  check (user_id is not null or for_admins)
);
create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);
alter table public.notifications enable row level security;
drop policy if exists n_select on public.notifications;
drop policy if exists n_update on public.notifications;
drop policy if exists n_delete on public.notifications;
create policy n_select on public.notifications for select using (user_id = auth.uid() or (for_admins and public.is_admin()));
create policy n_update on public.notifications for update using (user_id = auth.uid() or (for_admins and public.is_admin()))
  with check (user_id = auth.uid() or (for_admins and public.is_admin()));
create policy n_delete on public.notifications for delete using (user_id = auth.uid() or (for_admins and public.is_admin()));

do $$ begin
  alter publication supabase_realtime add table public.notifications;
exception when duplicate_object then null; when undefined_object then null; end $$;

create or replace function public.notify_admins(p_title text, p_body text, p_link text) returns void
language sql security definer set search_path = public as
$$ insert into public.notifications (for_admins, title, body, link) values (true, p_title, p_body, p_link) $$;
create or replace function public.notify_user(p_user uuid, p_title text, p_body text, p_link text) returns void
language sql security definer set search_path = public as
$$ insert into public.notifications (user_id, title, body, link) select p_user, p_title, p_body, p_link where p_user is not null $$;
revoke all on function public.notify_admins(text,text,text) from public, anon, authenticated;
revoke all on function public.notify_user(uuid,text,text,text) from public, anon, authenticated;

create or replace function public.trg_order_notify() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    perform public.notify_admins('New commission ' || new.reference, coalesce(new.customer->>'full_name','A customer') || ' · ' || coalesce(new.service->>'name',''), '/admin/orders?open=' || new.id);
  else
    if new.assignment_status is distinct from old.assignment_status then
      if new.assignment_status = 'offered' then
        perform public.notify_user(new.assigned_artist_id, 'New assignment offered', 'Commission ' || new.reference, '/artist');
      elsif new.assignment_status in ('accepted','declined') then
        perform public.notify_admins('Assignment ' || new.assignment_status, 'Commission ' || new.reference, '/admin/orders?open=' || new.id);
      end if;
    end if;
    if new.status is distinct from old.status and new.customer_id is not null then
      perform public.notify_user(new.customer_id, 'Order ' || new.reference || ' updated', 'Status: ' || replace(new.status,'_',' '), '/account');
    end if;
    if new.status = 'confirmed' and old.status = 'quoted' then
      perform public.notify_admins('Quotation accepted', 'Commission ' || new.reference, '/admin/orders?open=' || new.id);
    elsif new.status = 'completed' and old.status = 'awaiting_approval' then
      perform public.notify_admins('Customer approved the work', 'Commission ' || new.reference, '/admin/orders?open=' || new.id);
    end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_order_notify_ins on public.orders;
drop trigger if exists trg_order_notify_upd on public.orders;
create trigger trg_order_notify_ins after insert on public.orders for each row execute function public.trg_order_notify();
create trigger trg_order_notify_upd after update on public.orders for each row execute function public.trg_order_notify();

create or replace function public.trg_message_notify() returns trigger
language plpgsql security definer set search_path = public as $$
declare o public.orders;
begin
  select * into o from public.orders where id = new.order_id;
  if new.sender_role = 'customer' then
    perform public.notify_admins('Message from customer', 'Commission ' || o.reference, '/admin/messages?open=' || o.id);
  else
    perform public.notify_user(o.customer_id, 'New message from the studio', 'Commission ' || o.reference, '/account');
  end if;
  return new;
end $$;
drop trigger if exists trg_message_notify on public.order_messages;
create trigger trg_message_notify after insert on public.order_messages for each row execute function public.trg_message_notify();

create or replace function public.trg_update_notify() returns trigger
language plpgsql security definer set search_path = public as $$
declare o public.orders;
begin
  select * into o from public.orders where id = new.order_id;
  if new.author_id = o.assigned_artist_id then
    perform public.notify_admins('Artist ' || new.kind || ' on ' || o.reference, left(new.body, 120), '/admin/orders?open=' || o.id);
  end if;
  return new;
end $$;
drop trigger if exists trg_update_notify on public.order_updates;
create trigger trg_update_notify after insert on public.order_updates for each row execute function public.trg_update_notify();

create or replace function public.trg_application_notify() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.notify_admins('New artist application', null, '/admin/artists');
  return new;
end $$;
drop trigger if exists trg_application_notify on public.artist_applications;
create trigger trg_application_notify after insert on public.artist_applications for each row execute function public.trg_application_notify();

-- ---------- administrators: only an existing admin can create or remove another ----------
create or replace function public.admin_set_role(p_email text, p_role text) returns void
language plpgsql security definer set search_path = public as $$
declare target public.profiles;
begin
  if not public.is_admin() then raise exception 'Not authorised'; end if;
  if p_role not in ('admin','customer') then raise exception 'Role must be admin or customer'; end if;
  select * into target from public.profiles where lower(email) = lower(trim(p_email));
  if target.id is null then raise exception 'No registered account with that email. Ask them to sign up first.'; end if;
  if target.id = auth.uid() then raise exception 'You cannot change your own role.'; end if;
  if target.role = 'artist' then raise exception 'Artists cannot be made administrators directly.'; end if;
  update public.profiles set role = p_role where id = target.id;
end $$;

-- admin may list all admin accounts (profiles_admin_all already allows reads)

-- admin: link a guest order to a registered customer account (by email)
create or replace function public.admin_link_order(p_order uuid, p_email text) returns void
language plpgsql security definer set search_path = public as $$
declare t public.profiles;
begin
  if not public.is_admin() then raise exception 'Not authorised'; end if;
  select * into t from public.profiles where lower(email) = lower(trim(p_email)) and role = 'customer';
  if t.id is null then raise exception 'No customer account with that email.'; end if;
  update public.orders set customer_id = t.id, updated_at = now() where id = p_order;
end $$;

-- services: link to the order-wizard category for deep links
alter table public.services add column if not exists wizard_category text;
