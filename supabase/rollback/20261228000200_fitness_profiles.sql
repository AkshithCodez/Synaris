-- Destructive. Back up identity and fitness records before manual rollback.
begin;
drop function public.save_fitness_profile(jsonb,integer),public.find_member(text),public.my_fitness_profile();
drop table public.weekly_commitments, public.fitness_profiles;
alter table public.profiles drop column discoverable, drop column username;
grant update(display_name) on public.profiles to authenticated;
create policy edit_own_name on public.profiles for update to authenticated
  using(id=(select auth.uid())) with check(id=(select auth.uid()));
commit;
