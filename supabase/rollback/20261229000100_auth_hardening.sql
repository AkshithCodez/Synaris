begin;

drop function if exists public.check_username_available(text);

alter table public.profiles
  drop constraint if exists profiles_username_reserved;

create or replace function public.synaris_create_profile()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;
revoke all on function public.synaris_create_profile() from public, anon, authenticated;

commit;
