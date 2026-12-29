begin;

create or replace function public.mark_exercise(target text, kind text) returns void
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid();
begin
 if actor is null or kind is null or kind not in ('view','star','unstar') or not exists(
  select from public.exercises where id=target and not archived and
    ((owner_id is null and verification='approved') or owner_id=actor))
 then raise insufficient_privilege;end if;
 insert into public.exercise_activity as a(owner_id,exercise_id,favorite,viewed_at)
 values(actor,target,kind='star',case when kind='view' then now() end)
 on conflict(owner_id,exercise_id) do update set
 favorite=case when kind='view' then a.favorite else excluded.favorite end,
 viewed_at=case when kind='view' then greatest(a.viewed_at,excluded.viewed_at) else a.viewed_at end;
end $$;
revoke all on function public.mark_exercise(text,text) from public,anon;
grant execute on function public.mark_exercise(text,text) to authenticated;

drop policy if exists exercise_read_pending_reviewer on public.exercises;
drop function if exists public.is_catalog_reviewer();
drop table if exists public.catalog_reviewers;

commit;
