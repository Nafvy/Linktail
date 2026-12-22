-- Jalankan setelah membuat user admin di Supabase Authentication.
create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','member')) default 'member'
);
alter table public.user_roles enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'admin'
  );
$$;

drop policy if exists "Admins manage profiles" on public.profiles;
create policy "Admins manage profiles" on public.profiles
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage all links" on public.profile_links;
create policy "Admins manage all links" on public.profile_links
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Users read own role" on public.user_roles;
create policy "Users read own role" on public.user_roles
for select to authenticated using (user_id = auth.uid());

drop policy if exists "Admins read all roles" on public.user_roles;
create policy "Admins read all roles" on public.user_roles
for select to authenticated using (public.is_admin());
