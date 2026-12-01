-- =====================================================================
-- Citadel Chronicles Art Studios — database schema, RLS and storage
-- Run once in Supabase → SQL Editor. Safe to re-run (idempotent where possible).
-- After running, make yourself the owner:
--   update public.profiles set role = 'admin' where email = 'YOUR_EMAIL';
-- (Sign up on /login first so your profile row exists.)
-- =====================================================================
create extension if not exists pgcrypto;

-- ---------- profiles & roles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('admin','artist','customer')),
  full_name text, email text, phone text, avatar_url text,
  status text not null default 'active' check (status in ('active','suspended')),
  created_at timestamptz not null default now()
);

create or replace function public.app_role() returns text
language sql stable security definer set search_path = public as
$$ select role from public.profiles where id = auth.uid() and status = 'active' $$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce(public.app_role() = 'admin', false) $$;

-- Every signup becomes a CUSTOMER. Roles can only be raised by an admin (or the SQL editor).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name',''))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.guard_profile_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (new.role is distinct from old.role or new.status is distinct from old.status)
     and not (auth.uid() is null or public.is_admin()) then
    raise exception 'Only an administrator can change role or status';
  end if;
  return new;
end $$;
drop trigger if exists guard_profile_update on public.profiles;
create trigger guard_profile_update before update on public.profiles
  for each row execute function public.guard_profile_update();

alter table public.profiles enable row level security;
drop policy if exists profiles_self_read on public.profiles;
drop policy if exists profiles_self_update on public.profiles;
drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_self_read on public.profiles for select using (id = auth.uid());
create policy profiles_self_update on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_admin_all on public.profiles for all using (public.is_admin()) with check (public.is_admin());

-- ---------- artists ----------
create table if not exists public.artist_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  specialities text[] default '{}', bio text, portfolio_url text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create table if not exists public.artist_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  display_name text not null, bio text, specialities text[] default '{}', photo_url text,
  is_public boolean not null default false, is_featured boolean not null default false,
  sort_order int not null default 0, created_at timestamptz not null default now()
);
alter table public.artist_applications enable row level security;
alter table public.artist_profiles enable row level security;
drop policy if exists app_own_select on public.artist_applications;
drop policy if exists app_own_insert on public.artist_applications;
drop policy if exists app_admin on public.artist_applications;
create policy app_own_select on public.artist_applications for select using (user_id = auth.uid());
create policy app_own_insert on public.artist_applications for insert with check (user_id = auth.uid() and status = 'pending');
create policy app_admin on public.artist_applications for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists ap_public_read on public.artist_profiles;
drop policy if exists ap_own_read on public.artist_profiles;
drop policy if exists ap_own_update on public.artist_profiles;
drop policy if exists ap_admin on public.artist_profiles;
create policy ap_public_read on public.artist_profiles for select using (is_public);
create policy ap_own_read on public.artist_profiles for select using (user_id = auth.uid());
create policy ap_own_update on public.artist_profiles for update using (user_id = auth.uid())
  with check (user_id = auth.uid());
create policy ap_admin on public.artist_profiles for all using (public.is_admin()) with check (public.is_admin());

-- artists may edit profile text/photo but never visibility or featuring
create or replace function public.guard_artist_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (new.is_public is distinct from old.is_public or new.is_featured is distinct from old.is_featured
      or new.sort_order is distinct from old.sort_order)
     and not (auth.uid() is null or public.is_admin()) then
    raise exception 'Only an administrator can change visibility, featuring or order';
  end if;
  return new;
end $$;
drop trigger if exists guard_artist_profile on public.artist_profiles;
create trigger guard_artist_profile before update on public.artist_profiles
  for each row execute function public.guard_artist_profile();

create or replace function public.approve_artist(p_user uuid, p_approve boolean) returns void
language plpgsql security definer set search_path = public as $$
declare a public.artist_applications; n text;
begin
  if not public.is_admin() then raise exception 'Not authorised'; end if;
  select * into a from public.artist_applications where user_id = p_user;
  if a.id is null then raise exception 'No application found'; end if;
  if p_approve then
    update public.artist_applications set status = 'approved' where user_id = p_user;
    update public.profiles set role = 'artist' where id = p_user;
    select coalesce(nullif(full_name,''), email) into n from public.profiles where id = p_user;
    insert into public.artist_profiles (user_id, display_name, bio, specialities, is_public)
      values (p_user, n, a.bio, a.specialities, false)
      on conflict (user_id) do nothing;
  else
    update public.artist_applications set status = 'rejected' where user_id = p_user;
  end if;
end $$;

-- ---------- gallery ----------
create table if not exists public.gallery_categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.gallery_categories(id) on delete set null,
  slug text not null unique, name text not null, description text, group_name text,
  cover_url text, sort_order int not null default 0, is_published boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.artworks (
  id uuid primary key default gen_random_uuid(),
  title text not null, description text, image_url text not null, image_path text,
  category_id uuid references public.gallery_categories(id) on delete set null,
  artist_id uuid references public.profiles(id) on delete set null, artist_name text,
  tags text[] default '{}', medium text, dimensions text, created_on date,
  is_featured boolean not null default false, is_published boolean not null default false,
  submitted_by uuid references public.profiles(id) on delete set null,
  sort_order int not null default 0, created_at timestamptz not null default now()
);
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  title text not null, description text, cover_url text,
  is_published boolean not null default false, sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.collection_artworks (
  collection_id uuid references public.collections(id) on delete cascade,
  artwork_id uuid references public.artworks(id) on delete cascade,
  sort_order int not null default 0,
  primary key (collection_id, artwork_id)
);
alter table public.gallery_categories enable row level security;
alter table public.artworks enable row level security;
alter table public.collections enable row level security;
alter table public.collection_artworks enable row level security;
do $$ declare t text; begin
  foreach t in array array['gallery_categories','artworks','collections','collection_artworks'] loop
    execute format('drop policy if exists %I on public.%I', t||'_admin', t);
    execute format('create policy %I on public.%I for all using (public.is_admin()) with check (public.is_admin())', t||'_admin', t);
  end loop; end $$;
drop policy if exists gc_public on public.gallery_categories;
create policy gc_public on public.gallery_categories for select using (is_published);
drop policy if exists aw_public on public.artworks;
drop policy if exists aw_own_select on public.artworks;
drop policy if exists aw_own_insert on public.artworks;
drop policy if exists aw_own_update on public.artworks;
drop policy if exists aw_own_delete on public.artworks;
create policy aw_public on public.artworks for select using (is_published);
create policy aw_own_select on public.artworks for select using (submitted_by = auth.uid());
create policy aw_own_insert on public.artworks for insert
  with check (public.app_role() = 'artist' and submitted_by = auth.uid() and is_published = false and is_featured = false);
create policy aw_own_update on public.artworks for update using (submitted_by = auth.uid() and public.app_role() = 'artist')
  with check (submitted_by = auth.uid() and is_published = false and is_featured = false);
create policy aw_own_delete on public.artworks for delete using (submitted_by = auth.uid() and is_published = false);
drop policy if exists col_public on public.collections;
create policy col_public on public.collections for select using (is_published);
drop policy if exists ca_public on public.collection_artworks;
create policy ca_public on public.collection_artworks for select
  using (exists (select 1 from public.collections c where c.id = collection_id and c.is_published));

-- ---------- orders ----------
create table if not exists public.commission_rules (
  id uuid primary key default gen_random_uuid(), name text not null,
  studio_pct numeric not null default 20, artist_pct numeric not null default 80,
  is_default boolean not null default false,
  check (studio_pct + artist_pct = 100)
);
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  customer_id uuid references public.profiles(id) on delete set null,
  status text not null default 'pending_studio_review' check (status in
    ('pending_studio_review','in_review','quoted','confirmed','in_production','awaiting_approval','completed','cancelled')),
  service jsonb not null, answers jsonb not null default '{}', customer jsonb not null,
  idea_board jsonb,
  quotation_amount numeric, studio_pct numeric not null default 20, artist_pct numeric not null default 80,
  assigned_artist_id uuid references public.profiles(id) on delete set null,
  assignment_status text not null default 'unassigned' check (assignment_status in ('unassigned','offered','accepted','declined')),
  internal_notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.order_attachments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  path text not null, name text, mime text, size_bytes bigint, note text,
  kind text not null default 'reference' check (kind in ('reference','ideaboard','deliverable')),
  created_at timestamptz not null default now()
);
create table if not exists public.order_messages (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  sender_id uuid not null references public.profiles(id), sender_role text not null,
  body text not null, created_at timestamptz not null default now()
);
create table if not exists public.order_updates (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  author_id uuid not null references public.profiles(id),
  kind text not null default 'progress' check (kind in ('progress','submission')),
  body text not null, created_at timestamptz not null default now()
);
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  kind text not null check (kind in ('payment_in','artist_payout')),
  artist_id uuid references public.profiles(id),
  amount numeric not null check (amount > 0), method text, note text,
  recorded_by uuid references public.profiles(id), paid_at timestamptz not null default now()
);
alter table public.commission_rules enable row level security;
alter table public.orders enable row level security;
alter table public.order_attachments enable row level security;
alter table public.order_messages enable row level security;
alter table public.order_updates enable row level security;
alter table public.payments enable row level security;

drop policy if exists cr_admin on public.commission_rules;
create policy cr_admin on public.commission_rules for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists o_insert on public.orders;
drop policy if exists o_admin on public.orders;
drop policy if exists o_own_select on public.orders;
-- Guests and signed-in users may submit; they can never set price, artist or status.
create policy o_insert on public.orders for insert to anon, authenticated
  with check (status = 'pending_studio_review' and quotation_amount is null
    and assigned_artist_id is null and assignment_status = 'unassigned'
    and (customer_id is null or customer_id = auth.uid()));
create policy o_admin on public.orders for all using (public.is_admin()) with check (public.is_admin());
create policy o_own_select on public.orders for select using (customer_id = auth.uid());

-- Artists never read the orders table (it holds customer contact details); they use this view.
create or replace view public.artist_order_briefs as
  select id, reference, status, service, answers, idea_board, assignment_status,
         quotation_amount, artist_pct, created_at
  from public.orders where assigned_artist_id = auth.uid() and assignment_status in ('offered','accepted');
grant select on public.artist_order_briefs to authenticated;

create or replace function public.order_is_fresh(p_order uuid) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.orders where id = p_order and created_at > now() - interval '1 hour') $$;
create or replace function public.can_view_order(p_order uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (select 1 from public.orders o where o.id = p_order and
    (o.customer_id = auth.uid() or (o.assigned_artist_id = auth.uid() and o.assignment_status = 'accepted')))
$$;

drop policy if exists oa_insert on public.order_attachments;
drop policy if exists oa_select on public.order_attachments;
drop policy if exists oa_admin on public.order_attachments;
create policy oa_insert on public.order_attachments for insert to anon, authenticated
  with check (kind in ('reference','ideaboard') and public.order_is_fresh(order_id));
create policy oa_select on public.order_attachments for select using (public.can_view_order(order_id));
create policy oa_admin on public.order_attachments for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists om_select on public.order_messages;
drop policy if exists om_insert on public.order_messages;
create policy om_select on public.order_messages for select
  using (public.is_admin() or exists (select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid()));
create policy om_insert on public.order_messages for insert with check (sender_id = auth.uid() and (
  (public.is_admin() and sender_role = 'admin') or
  (sender_role = 'customer' and exists (select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid()))));

drop policy if exists ou_select on public.order_updates;
drop policy if exists ou_insert on public.order_updates;
create policy ou_select on public.order_updates for select
  using (public.is_admin() or exists (select 1 from public.orders o where o.id = order_id
    and o.assigned_artist_id = auth.uid() and o.assignment_status = 'accepted'));
create policy ou_insert on public.order_updates for insert with check (author_id = auth.uid() and (
  public.is_admin() or exists (select 1 from public.orders o where o.id = order_id
    and o.assigned_artist_id = auth.uid() and o.assignment_status = 'accepted')));

drop policy if exists pay_admin on public.payments;
drop policy if exists pay_own on public.payments;
create policy pay_admin on public.payments for all using (public.is_admin()) with check (public.is_admin());
create policy pay_own on public.payments for select using (
  (kind = 'artist_payout' and artist_id = auth.uid()) or
  (kind = 'payment_in' and exists (select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid())));

create or replace function public.respond_assignment(p_order uuid, p_accept boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.orders set assignment_status = case when p_accept then 'accepted' else 'declined' end, updated_at = now()
  where id = p_order and assigned_artist_id = auth.uid() and assignment_status = 'offered';
  if not found then raise exception 'No pending assignment'; end if;
end $$;
create or replace function public.customer_order_action(p_order uuid, p_action text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_action = 'accept_quote' then
    update public.orders set status = 'confirmed', updated_at = now()
      where id = p_order and customer_id = auth.uid() and status = 'quoted';
  elsif p_action = 'approve_work' then
    update public.orders set status = 'completed', updated_at = now()
      where id = p_order and customer_id = auth.uid() and status = 'awaiting_approval';
  else raise exception 'Unknown action'; end if;
  if not found then raise exception 'Action not available for this order'; end if;
end $$;

-- ---------- website content (tables ready; admin UI comes in the next phase) ----------
create table if not exists public.site_content (
  key text primary key, value jsonb not null default '{}', is_published boolean not null default true,
  updated_at timestamptz not null default now()
);
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(), title text not null, description text, image_url text,
  category text, price_text text, is_enabled boolean not null default true, sort_order int not null default 0
);
create table if not exists public.nav_items (
  id uuid primary key default gen_random_uuid(), label text not null, href text not null,
  sort_order int not null default 0, is_enabled boolean not null default true, is_system boolean not null default false
);
alter table public.site_content enable row level security;
alter table public.services enable row level security;
alter table public.nav_items enable row level security;
do $$ declare t text; begin
  foreach t in array array['site_content','services','nav_items'] loop
    execute format('drop policy if exists %I on public.%I', t||'_admin', t);
    execute format('create policy %I on public.%I for all using (public.is_admin()) with check (public.is_admin())', t||'_admin', t);
  end loop; end $$;
drop policy if exists sc_public on public.site_content;
create policy sc_public on public.site_content for select using (is_published);
drop policy if exists sv_public on public.services;
create policy sv_public on public.services for select using (is_enabled);
drop policy if exists nv_public on public.nav_items;
create policy nv_public on public.nav_items for select using (is_enabled);

-- ---------- storage ----------
insert into storage.buckets (id, name, public) values
  ('gallery','gallery',true), ('site','site',true), ('references','references',false)
on conflict (id) do nothing;

drop policy if exists st_public_read on storage.objects;
drop policy if exists st_admin_write on storage.objects;
drop policy if exists st_artist_write on storage.objects;
drop policy if exists st_ref_insert on storage.objects;
drop policy if exists st_ref_read on storage.objects;
create policy st_public_read on storage.objects for select using (bucket_id in ('gallery','site'));
create policy st_admin_write on storage.objects for all
  using (bucket_id in ('gallery','site','references') and public.is_admin())
  with check (bucket_id in ('gallery','site','references') and public.is_admin());
-- approved artists may write only inside their own folder: gallery/artists/<their uid>/...
create policy st_artist_write on storage.objects for all
  using (bucket_id = 'gallery' and public.app_role() = 'artist' and name like 'artists/' || auth.uid()::text || '/%')
  with check (bucket_id = 'gallery' and public.app_role() = 'artist' and name like 'artists/' || auth.uid()::text || '/%');
-- customer reference files: anyone can upload (write-only); only owner / assigned artist / admin can read
create policy st_ref_insert on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'references' and name like 'orders/%');
create policy st_ref_read on storage.objects for select using (bucket_id = 'references' and (
  public.is_admin() or exists (select 1 from public.order_attachments a where a.path = name and public.can_view_order(a.order_id))));

-- ---------- seed data (editable in the admin, not hardcoded in the app) ----------
insert into public.commission_rules (name, studio_pct, artist_pct, is_default)
  select 'Standard 20/80', 20, 80, true where not exists (select 1 from public.commission_rules);

insert into public.gallery_categories (slug, name, group_name, sort_order, description)
select s, n, g, o, d from (values
 ('paintings','Paintings','Traditional Art',1,'Original paintings in a range of media.'),
 ('canvas-paintings','Canvas Paintings','Traditional Art',2,'Works on stretched canvas.'),
 ('watercolour','Watercolour','Traditional Art',3,'Luminous, translucent watercolour work.'),
 ('acrylic','Acrylic','Traditional Art',4,'Bold, vibrant acrylic pieces.'),
 ('oil-paintings','Oil Paintings','Traditional Art',5,'Rich, layered oil paintings.'),
 ('sketches','Sketches','Traditional Art',6,'Studies and sketches.'),
 ('pencil-art','Pencil Art','Traditional Art',7,'Detailed graphite and pencil drawings.'),
 ('portraits','Portraits','Traditional Art',8,'Commissioned and studio portraits.'),
 ('alpona','Alpona','Traditional Art',9,'Bengali floor art and patterns.'),
 ('traditional-folk-art','Traditional and Folk Art','Traditional Art',10,'Folk and heritage art forms.'),
 ('illustration','Illustration','Traditional Art',11,'Hand-drawn illustration.'),
 ('mixed-media','Mixed Media','Traditional Art',12,'Works combining several media.'),
 ('portrait-photography','Portrait Photography','Photography',13,'People, in light.'),
 ('landscape-photography','Landscape Photography','Photography',14,'Places and horizons.'),
 ('nature-wildlife','Nature and Wildlife','Photography',15,'The natural world.'),
 ('architecture','Architecture','Photography',16,'Built spaces and structure.'),
 ('events','Events','Photography',17,'Moments from events.'),
 ('product-photography','Product Photography','Photography',18,'Products, styled and lit.'),
 ('creative-photography','Creative Photography','Photography',19,'Experimental photographic work.'),
 ('digital-art','Digital Art','Digital Creative Work',20,'Original digital artwork.'),
 ('digital-illustration','Digital Illustration','Digital Creative Work',21,'Digitally drawn illustration.'),
 ('graphic-design','Graphic Design','Digital Creative Work',22,'Visual communication design.'),
 ('logo-design','Logo Design','Digital Creative Work',23,'Brand marks and identities.'),
 ('poster-design','Poster Design','Digital Creative Work',24,'Posters and print layouts.'),
 ('ui-ux','UI/UX Projects','Digital Creative Work',25,'Interface and experience design.'),
 ('website-designs','Website Designs','Digital Creative Work',26,'Designed and built websites.'),
 ('digital-mockups','Digital Mockups','Digital Creative Work',27,'Presentation mockups.'),
 ('craft','Craft','Additional',28,'Handmade craft pieces.'),
 ('experimental-art','Experimental Art','Additional',29,'Boundary-pushing experiments.'),
 ('other-creative-works','Other Creative Works','Additional',30,'Everything else we make.')
) as v(s,n,g,o,d)
where not exists (select 1 from public.gallery_categories);
