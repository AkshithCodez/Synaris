begin;

-- Additive, backwards-compatible support for explicit unknown/unspecified difficulty.
-- Does not alter any existing rows or previously deployed migrations.
insert into public.exercise_terms (family, code, label)
values ('difficulty', 'unknown', 'Unspecified')
on conflict (family, code) do update set label = excluded.label;

-- Update browse_exercises difficulty sort order to place unspecified difficulty after Beginner/Intermediate/Advanced.
create or replace function public.browse_exercises(filters jsonb) returns jsonb
language sql stable security invoker set search_path='' as $$
 with params as (
   select regexp_replace(lower(left(coalesce(filters->>'q',''),100)),'[^[:alnum:]]','','g') as needle,
    coalesce(filters->>'sort','name') as ordering,coalesce(filters->>'scope','all') as scope
 ), matching as (
 select e.id,e.name,e.primary_muscles,e.secondary_muscles,e.equipment,e.category,e.difficulty,e.pattern,e.mechanics,
   e.owner_id is not null as personal,coalesce(a.favorite,false) as favorite,a.viewed_at,e.created_at,
   case when p.scope='recent' then a.viewed_at end as recent,
   case when p.ordering='newest' and p.scope<>'recent' then e.created_at end as newest,
   case when p.ordering='difficulty' and p.scope<>'recent' then coalesce(array_position(array['easy','mid','hard','unknown'],e.difficulty),5) end as tier
 from public.exercises e cross join params p
 left join public.exercise_activity a on a.exercise_id=e.id and a.owner_id=auth.uid()
 where not e.archived
 and (p.scope='all' or (p.scope='mine' and e.owner_id=auth.uid()) or
      (p.scope='favorites' and a.favorite) or (p.scope='recent' and a.viewed_at is not null))
 and (p.needle='' or e.search_text like '%'||p.needle||'%')
 and (coalesce(filters->>'muscle','')='' or (e.primary_muscles||e.secondary_muscles) && array[filters->>'muscle'])
 and (coalesce(filters->>'gear','')='' or e.equipment @> array[filters->>'gear'])
 and (coalesce(filters->>'difficulty','')='' or e.difficulty=filters->>'difficulty')
 and (coalesce(filters->>'pattern','')='' or e.pattern=filters->>'pattern')
 and (coalesce(filters->>'category','')='' or e.category=filters->>'category')
 and (coalesce(filters->>'mechanics','')='' or e.mechanics=filters->>'mechanics')
 ), page as (
 select * from matching order by recent desc,newest desc,tier,lower(name),id
 limit 12 offset 12*least(10000,greatest(0,coalesce((filters->>'page')::integer,1)-1))
 )
 select jsonb_build_object('total',(select count(*) from matching),'items',coalesce((select jsonb_agg(to_jsonb(page)-'recent'-'newest'-'tier') from page),'[]'))
$$;

revoke all on function public.browse_exercises(jsonb) from public,anon,authenticated;
grant execute on function public.browse_exercises(jsonb) to authenticated;

commit;
