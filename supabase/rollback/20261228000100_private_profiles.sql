-- Destructive. Export profiles before running this manual rollback.
begin;
drop trigger synaris_profile_after_signup on auth.users;
drop function public.synaris_create_profile();
drop table public.profiles;
commit;
