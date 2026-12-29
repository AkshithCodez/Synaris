-- Run as a single script in the dedicated development SQL editor.
-- Complete onboarding with two synthetic profiles using these usernames first.
-- Temporarily assume the API role. No persistent writes or private values returned.
begin;
do $$
declare a uuid; b uuid;
begin
  select id into strict a from public.profiles where username='synaris_qa_one';
  select id into strict b from public.profiles where username='synaris_qa_two';
  perform set_config('test.actor_a',a::text,true);
  perform set_config('test.actor_b',b::text,true);
end $$;
set local role authenticated;
do $$
declare actor text;
begin
  foreach actor in array array[current_setting('test.actor_a'),current_setting('test.actor_b')] loop
    perform set_config('request.jwt.claim.sub',actor,true);
    perform set_config('request.jwt.claims',jsonb_build_object('sub',actor,'role','authenticated')::text,true);
    if auth.uid() is distinct from actor::uuid
       or (select count(*) from public.profiles)<>1
       or (select count(*) from public.fitness_profiles)<>1
       or not exists(select from public.fitness_profiles where id=auth.uid())
       or not exists(select from public.weekly_commitments where owner_id=auth.uid())
       or exists(select from public.weekly_commitments where owner_id<>auth.uid())
       or public.my_fitness_profile()->'fitness'->>'completed_at' is null
       or has_table_privilege(current_user,'public.fitness_profiles','UPDATE')
       or has_table_privilege(current_user,'public.weekly_commitments','INSERT')
       or has_column_privilege(current_user,'public.profiles','display_name','UPDATE')
    then raise exception 'Profile isolation check failed'; end if;
  end loop;
end $$;
select 'Both authenticated roles passed' as result;
rollback;
