begin;
create schema if not exists extensions;
create extension if not exists pg_trgm with schema extensions;
set local search_path=pg_catalog,extensions,public;

create table public.exercise_terms(
 family text not null, code text not null, label text not null,
 primary key(family,code)
);
insert into public.exercise_terms values
('muscles','pecs','Chest'),
('muscles','upperPecs','Upper chest'),
('muscles','lowerPecs','Lower chest'),
('muscles','lats','Lats'),
('muscles','upperBack','Upper back'),
('muscles','midBack','Middle back'),
('muscles','lowerBack','Lower back'),
('muscles','traps','Trapezius'),
('muscles','front','Front deltoids'),
('muscles','side','Side deltoids'),
('muscles','rear','Rear deltoids'),
('muscles','biceps','Biceps'),
('muscles','triceps','Triceps'),
('muscles','grip','Forearms'),
('muscles','quads','Quadriceps'),
('muscles','hams','Hamstrings'),
('muscles','calves','Calves'),
('muscles','glutes','Glutes'),
('muscles','abductors','Hip abductors'),
('muscles','adductors','Hip adductors'),
('muscles','abs','Abdominals'),
('muscles','obliques','Obliques'),
('muscles','core','Deep core'),
('muscles','cuff','Rotator cuff'),
('muscles','serratus','Serratus anterior'),
('muscles','hipFlexors','Hip flexors'),
('muscles','full','Full body'),
('equipment','bar','Barbell'),
('equipment','db','Dumbbell'),
('equipment','cable','Cable machine'),
('equipment','smith','Smith machine'),
('equipment','plate','Plate-loaded machine'),
('equipment','stack','Selectorized machine'),
('equipment','kb','Kettlebell'),
('equipment','band','Resistance band'),
('equipment','bw','Bodyweight'),
('equipment','assist','Assisted machine'),
('equipment','cardio','Cardio equipment'),
('equipment','bench','Bench'),
('equipment','rail','Pull-up bar'),
('equipment','mat','Mat'),
('equipment','other','Other equipment'),
('patterns','push','Horizontal push'),
('patterns','press','Vertical push'),
('patterns','row','Horizontal pull'),
('patterns','pull','Vertical pull'),
('patterns','squat','Squat'),
('patterns','hinge','Hip hinge'),
('patterns','lunge','Lunge'),
('patterns','carry','Carry'),
('patterns','rotate','Rotation'),
('patterns','brace','Anti-rotation'),
('patterns','isolate','Isolation'),
('patterns','aerobic','Cardiovascular movement'),
('patterns','stretch','Mobility & flexibility'),
('patterns','hold','Isometric hold'),
('patterns','flex','Trunk flexion'),
('difficulty','easy','Beginner'),
('difficulty','mid','Intermediate'),
('difficulty','hard','Advanced'),
('categories','Push','Push'),
('categories','Pull','Pull'),
('categories','Legs','Legs'),
('categories','Core','Core'),
('categories','Full','Full body'),
('categories','Cardio','Cardio'),
('categories','Mobility','Mobility'),
('mechanics','compound','Compound'),
('mechanics','isolation','Isolation'),
('mechanics','other','Other'),
('laterality','both','Bilateral'),
('laterality','one','Unilateral'),
('laterality','alternating','Alternating'),
('metrics','weight','Resistance weight'),
('metrics','reps','Repetitions'),
('metrics','body','Bodyweight'),
('metrics','added','Added weight'),
('metrics','assistance','Assistance weight'),
('metrics','time','Duration'),
('metrics','distance','Distance'),
('metrics','speed','Speed'),
('metrics','incline','Incline'),
('metrics','level','Resistance level'),
('metrics','pace','Pace');

create table public.exercises(
 id text primary key check(id ~ '^[a-z0-9-]{1,80}$'),
 owner_id uuid references public.profiles(id) on delete cascade,
 name text not null check(name=btrim(name) and char_length(name) between 2 and 100 and name !~ '[[:cntrl:]]'),
 aliases text[] not null default '{}', search_text text not null,
 primary_muscles text[] not null check(cardinality(primary_muscles)>0),
 secondary_muscles text[] not null default '{}',
 equipment text[] not null check(cardinality(equipment)>0),
 pattern text not null,category text not null,difficulty text not null,mechanics text not null,laterality text not null,
 metrics text[] not null check(cardinality(metrics)>0 and not(metrics @> array['assistance'] and metrics && array['weight','added'])),
 description text not null default '', steps text[] not null default '{}', mistakes text[] not null default '{}',
 safety text not null default '', notes text not null default '' check(length(notes)<=1000),
 variations text[] not null default '{}', media jsonb,
 source text not null, license text not null, attribution text not null, verification text not null,
 archived boolean not null default false, revision integer not null default 1,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check(not(primary_muscles && secondary_muscles)),
 check((owner_id is null and verification in ('approved','pending') and source<>'' and license<>'' and id not like 'personal-%')
    or (owner_id is not null and verification='personal' and media is null and id like 'personal-%'))
);
create unique index exercise_catalog_name on public.exercises(lower(name)) where owner_id is null;
create unique index exercise_owner_name on public.exercises(owner_id,lower(name)) where owner_id is not null and not archived;
create index exercise_browse on public.exercises(lower(name),id) where not archived;
create index exercise_owner on public.exercises(owner_id,id);
create index exercise_muscles on public.exercises using gin ((primary_muscles||secondary_muscles));
create index exercise_gear on public.exercises using gin(equipment);
create index exercise_class on public.exercises(category,pattern,difficulty) where not archived;
create index exercise_keywords on public.exercises using gin(search_text gin_trgm_ops);

-- Compact, bounded sets share a controlled vocabulary for official and private entries.
create function public.check_exercise_terms() returns trigger language plpgsql
set search_path='' as $$
declare item record;
begin
 select string_agg(regexp_replace(lower(term),'[^[:alnum:]]','','g'),' ')
 into new.search_text from unnest(array[new.name]||new.aliases) as words(term);
 for item in select * from (values
 ('muscles',new.primary_muscles||new.secondary_muscles),
 ('equipment',new.equipment),('metrics',new.metrics),('patterns',array[new.pattern]),
 ('categories',array[new.category]),('difficulty',array[new.difficulty]),
 ('mechanics',array[new.mechanics]),('laterality',array[new.laterality])) as v(family,codes)
 loop
   if cardinality(item.codes)<>(select count(*) from public.exercise_terms t
       where t.family=item.family and t.code=any(item.codes)) then raise check_violation; end if;
 end loop;
 if tg_op='UPDATE' then new.updated_at=clock_timestamp();new.revision=old.revision+1;end if;
 return new;
end $$;
create trigger exercise_terms_valid before insert or update on public.exercises
 for each row execute function public.check_exercise_terms();

create table public.exercise_activity(
 owner_id uuid not null references public.profiles(id) on delete cascade,
 exercise_id text not null references public.exercises(id) on delete cascade,
 favorite boolean not null default false, viewed_at timestamptz,
 primary key(owner_id,exercise_id)
);
create index activity_exercise on public.exercise_activity(exercise_id);
create index activity_favorites on public.exercise_activity(owner_id,exercise_id) where favorite;
create index activity_recent on public.exercise_activity(owner_id,viewed_at desc) where viewed_at is not null;

alter table public.exercises enable row level security;
alter table public.exercise_terms enable row level security;
alter table public.exercise_activity enable row level security;
revoke all on public.exercises,public.exercise_terms,public.exercise_activity from public,anon,authenticated;
grant select on public.exercises,public.exercise_terms,public.exercise_activity to authenticated;
create policy terms_read on public.exercise_terms for select to authenticated using(true);
create policy exercise_read on public.exercises for select to authenticated using(
  (owner_id is null and verification='approved' and not archived) or owner_id=(select auth.uid()));
create policy activity_read on public.exercise_activity for select to authenticated using(owner_id=(select auth.uid()));

create function public.browse_exercises(filters jsonb) returns jsonb
language sql stable security invoker set search_path='' as $$
 with params as (
   select regexp_replace(lower(left(coalesce(filters->>'q',''),100)),'[^[:alnum:]]','','g') as needle,
    coalesce(filters->>'sort','name') as ordering,coalesce(filters->>'scope','all') as scope
 ), matching as (
 select e.id,e.name,e.primary_muscles,e.secondary_muscles,e.equipment,e.category,e.difficulty,e.pattern,e.mechanics,
   e.owner_id is not null as personal,coalesce(a.favorite,false) as favorite,a.viewed_at,e.created_at,
   case when p.scope='recent' then a.viewed_at end as recent,
   case when p.ordering='newest' and p.scope<>'recent' then e.created_at end as newest,
   case when p.ordering='difficulty' and p.scope<>'recent' then array_position(array['easy','mid','hard'],e.difficulty) end as tier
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

create function public.exercise_detail(target text) returns jsonb
language sql stable security invoker set search_path='' as $$
 select (to_jsonb(e)-'owner_id'-'search_text')||jsonb_build_object(
 'personal',e.owner_id is not null,'favorite',coalesce(a.favorite,false),
 'related',coalesce((select jsonb_agg(to_jsonb(x)) from (
  select r.id,r.name,r.equipment,r.primary_muscles,r.difficulty,r.pattern,r.id=any(e.variations) as variation,
    coalesce(s.favorite,false) as favorite
  from public.exercises r left join public.exercise_activity s on s.owner_id=auth.uid() and s.exercise_id=r.id
  where r.id<>e.id and not r.archived and
    (r.id=any(e.variations) or (r.primary_muscles && e.primary_muscles and r.pattern=e.pattern))
  order by variation desc, favorite desc,r.name limit 40
 ) x),'[]'))
 from public.exercises e left join public.exercise_activity a on a.owner_id=auth.uid() and a.exercise_id=e.id
 where e.id=target and not e.archived
$$;

create function public.mark_exercise(target text,kind text) returns void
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

create function public.write_custom_exercise(payload jsonb) returns text
language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid(); target text:=payload->>'id'; result text;
begin
 if actor is null then raise insufficient_privilege;end if;
 if payload->>'archive'='true' then
   update public.exercises set archived=true where owner_id=actor and id=target and not archived
     and revision=(payload->>'revision')::integer returning id into result;
 else
 if length(payload::text)>16000 or length(payload->>'instructions')>2000 then raise check_violation;end if;
 if target is not null and not exists(select from public.exercises where id=target and owner_id=actor and not archived)
   then raise insufficient_privilege; end if;
 insert into public.exercises as e(id,owner_id,name,primary_muscles,secondary_muscles,equipment,
 pattern,category,difficulty,mechanics,laterality,metrics,steps,notes,source,license,attribution,verification)
 values(coalesce(target,'personal-'||gen_random_uuid()::text),actor,btrim(payload->>'name'),
 array(select jsonb_array_elements_text(payload->'primary_muscles')),
 array(select jsonb_array_elements_text(payload->'secondary_muscles')),
 array(select jsonb_array_elements_text(payload->'equipment')),
 payload->>'pattern',payload->>'category',payload->>'difficulty',payload->>'mechanics',payload->>'laterality',
 array(select jsonb_array_elements_text(payload->'metrics')),
 string_to_array(coalesce(payload->>'instructions',''),E'\n'),coalesce(payload->>'notes',''),
 'Personal exercise','Private','Creator only','personal')
 on conflict(id) do update set name=excluded.name,primary_muscles=excluded.primary_muscles,
 secondary_muscles=excluded.secondary_muscles,equipment=excluded.equipment,pattern=excluded.pattern,
 category=excluded.category,difficulty=excluded.difficulty,mechanics=excluded.mechanics,
 laterality=excluded.laterality,metrics=excluded.metrics,steps=excluded.steps,notes=excluded.notes
 where e.owner_id=actor and not e.archived and e.revision=(payload->>'revision')::integer returning id into result;
 end if;
 if result is null then raise exception 'stale or unavailable' using errcode='PT409';end if;
 return result;
end $$;
revoke all on function public.check_exercise_terms(), public.browse_exercises(jsonb), public.exercise_detail(text),
 public.mark_exercise(text,text), public.write_custom_exercise(jsonb) from public,anon,authenticated;
grant execute on function public.browse_exercises(jsonb), public.exercise_detail(text),
 public.mark_exercise(text,text),public.write_custom_exercise(jsonb) to authenticated;
commit;
