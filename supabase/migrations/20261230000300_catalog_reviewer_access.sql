begin;

-- Restricted developer/reviewer allowlist for inspecting pending catalog exercises.
-- Empty by default; NO client grants. Zero global RLS weakening for ordinary users.
create table if not exists public.catalog_reviewers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.catalog_reviewers enable row level security;
revoke all on public.catalog_reviewers from public, anon, authenticated;

create or replace function public.is_catalog_reviewer() returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null
     and exists (select 1 from public.catalog_reviewers where user_id = auth.uid());
$$;
revoke all on function public.is_catalog_reviewer() from public, anon;
grant execute on function public.is_catalog_reviewer() to authenticated;

-- Allowlisted reviewers can read pending (non-archived) catalog exercises.
-- Ordinary users remain restricted to verification = 'approved' via existing exercise_read policy.
create policy exercise_read_pending_reviewer on public.exercises
  for select to authenticated
  using (
    owner_id is null
    and verification = 'pending'
    and not archived
    and public.is_catalog_reviewer()
  );

-- Allowlisted reviewers can also mark/favorite pending exercises when testing locally.
create or replace function public.mark_exercise(target text, kind text) returns void
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid();
begin
 if actor is null or kind is null or kind not in ('view','star','unstar') or not exists(
  select from public.exercises where id=target and not archived and
    ((owner_id is null and (verification='approved' or (verification='pending' and public.is_catalog_reviewer())))
     or owner_id=actor))
 then raise insufficient_privilege;end if;
 insert into public.exercise_activity as a(owner_id,exercise_id,favorite,viewed_at)
 values(actor,target,kind='star',case when kind='view' then now() end)
 on conflict(owner_id,exercise_id) do update set
 favorite=case when kind='view' then a.favorite else excluded.favorite end,
 viewed_at=case when kind='view' then greatest(a.viewed_at,excluded.viewed_at) else a.viewed_at end;
end $$;
revoke all on function public.mark_exercise(text,text) from public,anon;
grant execute on function public.mark_exercise(text,text) to authenticated;

commit;
