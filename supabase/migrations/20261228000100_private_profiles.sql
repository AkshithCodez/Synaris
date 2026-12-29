begin;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (
    display_name is null or (
      display_name = btrim(display_name) and
      char_length(display_name) between 1 and 64 and
      display_name !~ '[[:cntrl:]]'
    )
  ),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated;
grant select, update (display_name) on public.profiles to authenticated;

create policy read_own_profile on public.profiles
  for select to authenticated using (id = (select auth.uid()));

create policy edit_own_name on public.profiles
  for update to authenticated using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- The primary key indexes both ownership lookups and the foreign key.
-- No user-editable metadata enters this privileged function.
create function public.synaris_create_profile()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;
revoke all on function public.synaris_create_profile() from public, anon, authenticated;

create trigger synaris_profile_after_signup after insert on auth.users
  for each row execute function public.synaris_create_profile();

insert into public.profiles (id) select id from auth.users on conflict (id) do nothing;
commit;
