begin;

-- Make profile creation trigger idempotent for identity linking / retries.
create or replace function public.synaris_create_profile()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function public.synaris_create_profile() from public, anon, authenticated;

-- Protect reserved usernames at the database boundary.
alter table public.profiles
  add constraint profiles_username_reserved check (
    username is null or username <> all (array[
      'admin','administrator','synaris','support','system','root',
      'moderator','mod','official','staff','security','help',
      'api','auth','login','signup','verify','reset','forgot',
      'onboarding','profile','settings','account','null','undefined',
      'me','home','train','progress','play','nutrition','device'
    ])
  );

-- Authenticated-only boolean availability check. Never exposes emails, IDs or private fields.
create function public.check_username_available(candidate text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select
    auth.uid() is not null
    and candidate is not null
    and lower(btrim(candidate)) ~ '^[a-z][a-z0-9_]{2,23}$'
    and lower(btrim(candidate)) <> all (array[
      'admin','administrator','synaris','support','system','root',
      'moderator','mod','official','staff','security','help',
      'api','auth','login','signup','verify','reset','forgot',
      'onboarding','profile','settings','account','null','undefined',
      'me','home','train','progress','play','nutrition','device'
    ])
    and not exists (
      select 1
      from public.profiles p
      where p.username = lower(btrim(candidate))
        and p.id <> auth.uid()
    );
$$;
revoke all on function public.check_username_available(text) from public, anon, authenticated;
grant execute on function public.check_username_available(text) to authenticated;

commit;
