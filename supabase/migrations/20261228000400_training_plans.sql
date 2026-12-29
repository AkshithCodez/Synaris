begin;

-- One owner's revision counter also serializes changes to the activation timeline.
create table public.training_versions (
 owner_id uuid not null references public.fitness_profiles(id) on delete cascade,
 seq integer not null check(seq>0),
 entity uuid not null,
 kind text not null check(kind in ('plan','workout')),
 name text not null check(length(btrim(name)) between 1 and 80),
 days jsonb not null check(jsonb_typeof(days)='array' and jsonb_array_length(days)=case kind when 'plan' then 7 else 1 end),
 archived boolean not null default false,
 recorded_at timestamptz not null default clock_timestamp(),
 primary key(owner_id,seq)
);
create index training_entity on public.training_versions(owner_id,entity,seq desc);
create table public.training_assignments (
 owner_id uuid not null,
 seq integer not null check(seq>0),
 version integer not null,
 starts date not null,
 through date check(through>=starts and through<=starts+6),
 positions integer[] not null check(cardinality(positions)=7 and positions @> array[0,1,2,3,4,5,6]),
 recorded_at timestamptz not null default clock_timestamp(),
 foreign key(owner_id,version) references public.training_versions(owner_id,seq) on delete cascade,
 primary key(owner_id,seq)
);
create index training_timeline on public.training_assignments(owner_id,starts desc,seq desc);
alter table public.training_versions enable row level security;
alter table public.training_assignments enable row level security;
revoke all on public.training_versions, public.training_assignments from public,anon,authenticated;
grant select on public.training_versions, public.training_assignments to authenticated;
create policy read_own_versions on public.training_versions for select to authenticated using(owner_id=(select auth.uid()));
create policy read_own_assignments on public.training_assignments for select to authenticated using(owner_id=(select auth.uid()));

-- Canonicalize snapshots here, never trust a client-supplied exercise or metric list.
create function public.training_day(d jsonb, actor uuid) returns jsonb language plpgsql set search_path='' as $$
declare
 x jsonb; p jsonb; e public.exercises; k text; n numeric; items jsonb:='[]'; allowed text[];
begin
 if (jsonb_typeof(d->'name')='string' and length(trim(d->>'name')) between 1 and 80
 and d->>'type' in ('Train','Recovery','Rest') and jsonb_typeof(d->'items')='array'
 and jsonb_array_length(d->'items') between 0 and 30
 and (d->>'type'<>'Train' or jsonb_array_length(d->'items')>0)
 and (d->>'type'<>'Rest' or jsonb_array_length(d->'items')=0)) is not true then raise exception 'Invalid day'; end if;
 for x in select value from jsonb_array_elements(d->'items') loop
  select * into e from public.exercises where id=x->'ex'->>'id' and not archived and
    (owner_id=actor or (owner_id is null and verification='approved')) for share;
  if e.id is null or (x->'ex'->>'revision')::int is distinct from e.revision then raise exception 'Unavailable exercise' using errcode='PT422'; end if;
  p:=x->'rx';
  if (jsonb_typeof(p)='object' and p ? 'sets' and p ? 'rest'
   and (not ('reps'=any(e.metrics)) or p ? 'reps')
   and (not ('time'=any(e.metrics)) or p ? 'time')
   and (not ('distance'=any(e.metrics)) or p ? 'distance' or p ? 'time')
   and jsonb_typeof(x->'notes')='string' and length(x->>'notes')<=600
   and jsonb_typeof(x->'group')='string' and length(x->>'group')<=40
   and x->>'block' in ('Working','Superset','Drop set','Circuit','Warm-up','Cooldown','Group')
   and jsonb_typeof(x->'optional')='boolean' and jsonb_typeof(x->'side')='boolean') is not true then raise exception 'Invalid prescription'; end if;
  allowed:=array['sets','rest','rpe','warmup']||array_remove(e.metrics,'body');
  if 'reps'=any(e.metrics) then allowed:=allowed||array['max','rir'];end if;
  if 'body'=any(e.metrics) then allowed:=allowed||array['added','assistance'];end if;
  if e.metrics && array['time','distance','speed','pace'] then allowed:=array_append(allowed,'intensity');end if;
  for k in select jsonb_object_keys(p) loop
   if not(k=any(allowed)) or jsonb_typeof(p->k)<>'number' then raise exception 'Unsupported target'; end if;
   n:=(p->>k)::numeric;
   if n < (case when k in ('rest','warmup','rir','incline','weight','assistance','added') then 0 else 0.000001 end)
    or n > (case k when 'sets' then 100 when 'warmup' then 50 when 'rpe' then 10 when 'rir' then 10 when 'intensity' then 100 when 'incline' then 100 when 'time' then 86400 when 'rest' then 3600 else 10000 end)
    or (k='rpe' and n<1)
    or (k in ('sets','warmup','reps','max','rir') and n<>trunc(n)) then raise exception 'Invalid target';end if;
  end loop;
  if (p->>'max')::numeric<(p->>'reps')::numeric or (p ? 'rpe' and p ? 'rir') or (p ? 'assistance' and p ?| array['weight','added']) then raise exception 'Conflicting targets'; end if;
  items:=items||jsonb_build_object('ex',jsonb_build_object('id',e.id,'revision',e.revision,'name',e.name,
    'equipment',e.equipment,'metrics',e.metrics,'primary_muscles',e.primary_muscles,'secondary_muscles',e.secondary_muscles,
    'difficulty',e.difficulty,'laterality',e.laterality),'rx',p,'group',x->'group','block',x->'block',
    'side',x->'side','optional',x->'optional','notes',x->'notes');
 end loop;
 return jsonb_build_object('type',d->'type','name',trim(d->>'name'),'items',items);
end $$;
revoke all on function public.training_day(jsonb,uuid) from public,anon,authenticated;

create function public.training_write(payload jsonb) returns integer language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid(); today date; op text:=payload->>'op'; s int; v public.training_versions; a public.training_assignments;
 start_day date; finish date; positions int[]:=array[0,1,2,3,4,5,6]; data jsonb:='[]'; d jsonb;
begin
 select (now() at time zone zone)::date into today from public.fitness_profiles where id=actor for update;
 if today is null or octet_length(payload::text)>450000 then raise exception 'Invalid request';end if;
 select greatest(coalesce((select max(seq) from public.training_versions where owner_id=actor),0),
 coalesce((select max(seq) from public.training_assignments where owner_id=actor),0))+1 into s;
 if (payload->>'base')::int is distinct from s-1 then raise exception 'Stale schedule' using errcode='PT409';end if;
 if payload->>'entity' is not null then
  select * into v from public.training_versions where owner_id=actor and entity=(payload->>'entity')::uuid order by seq desc limit 1;
  if v.seq is null or v.archived then raise exception 'Unavailable plan' using errcode='42501';end if;
 end if;
 if op='save' then
  if (v.kind is not null and v.kind is distinct from payload->>'kind') or jsonb_typeof(payload->'name') is distinct from 'string' or jsonb_array_length(payload->'days')>7 then raise exception 'Invalid type';end if;
  for d in select value from jsonb_array_elements(payload->'days') loop
   data:=data||public.training_day(d,actor);
  end loop;
  insert into public.training_versions(owner_id,seq,entity,kind,name,days)
  values(actor,s,coalesce(v.entity,gen_random_uuid()),payload->>'kind',trim(payload->>'name'),data);
 elsif op='archive' and v.seq is not null then
  if exists(select from public.training_assignments t join public.training_versions r on r.owner_id=t.owner_id and r.seq=t.version
    where t.owner_id=actor and r.entity=v.entity and t.through is null
    and not exists(select from public.training_assignments later where later.owner_id=actor and later.through is null
      and (later.starts,later.seq)>(t.starts,t.seq) and later.starts<=greatest(today,t.starts))) then raise exception 'Switch plans before archiving' using errcode='PT423'; end if;
  insert into public.training_versions(owner_id,seq,entity,kind,name,days,archived)
   values(actor,s,v.entity,v.kind,v.name,v.days,true);
 elsif op in ('activate','temporary') then
  start_day:=(payload->>'starts')::date;
  if start_day is null or start_day<today or start_day>today+730 then raise exception 'Invalid start';end if;
  if op='temporary' then
   finish:=start_day+7-extract(isodow from start_day)::int;
   select * into a from public.training_assignments where owner_id=actor and starts<=start_day and through is null order by starts desc,seq desc limit 1;
   if a.version is null or exists(select from public.training_assignments where owner_id=actor and starts>start_day and starts<=finish and through is null)
   then raise exception 'Split week';end if;
   -- A prior swap can carry a different weekday into the remaining days.
   select * into a from public.training_assignments t where t.owner_id=actor and t.starts<=start_day
    and (t.seq=a.seq or (t.seq>a.seq and t.starts>=a.starts and t.through>=start_day))
    order by t.starts desc,t.seq desc limit 1;
   select array_agg(value::int order by ord) into positions from jsonb_array_elements_text(payload->'positions') with ordinality as j(value,ord);
   for i in 1..7 loop
    if positions[i] is null or (i<extract(isodow from start_day) and positions[i]<>a.positions[i]) then raise exception 'Invalid move';end if;
   end loop;
   v.seq:=a.version;
  elsif v.kind is distinct from 'plan' then raise exception 'Plan required';end if;
  insert into public.training_assignments values(actor,s,v.seq,start_day,finish,positions,clock_timestamp());
 else raise exception 'Invalid operation';end if;
 return s;
end $$;

create function public.training_read(options jsonb) returns jsonb language plpgsql stable set search_path='' as $$
declare
 actor uuid:=auth.uid(); today date; monday date; skip_count int:=greatest(0,least(100000,coalesce((options->>'offset')::int,0)));
begin
 select (now() at time zone zone)::date into today from public.fitness_profiles where id=actor;
 if today is null then raise exception 'Missing profile'; end if;
 if options ? 'templates' then
  return jsonb_build_object('templates',coalesce((select jsonb_agg(r) from (
    select entity,kind,name,seq from (select distinct on(entity) entity,kind,name,seq,archived
    from public.training_versions where owner_id=actor and kind='workout' order by entity,seq desc) u
    where not archived order by seq desc limit 20 offset skip_count) r),'[]'));
 end if;
 if options ? 'version' then
  return (select to_jsonb(v)-'owner_id' from public.training_versions v where owner_id=actor and seq=(options->>'version')::int);
 end if;
 monday:=date_trunc('week',coalesce((options->>'week')::date,today)::timestamp)::date;
 return jsonb_build_object('today',today,'monday',monday,
 'commitment',(select days from public.weekly_commitments where owner_id=actor and starts_on<=monday order by starts_on desc limit 1),
 'base',greatest(coalesce((select max(seq) from public.training_versions where owner_id=actor),0),
 coalesce((select max(seq) from public.training_assignments where owner_id=actor),0)),
 'saved',coalesce((select jsonb_agg(r) from (select entity,kind,name,seq from
 (select distinct on(entity) entity,kind,name,seq,archived from public.training_versions where owner_id=actor order by entity,seq desc) u
 where not archived order by seq desc limit 20 offset skip_count) r),'[]'),
 'history',coalesce((select jsonb_agg(r) from (
 select seq,seq as version,name,case when archived then 'Archived' else kind end as action,recorded_at,null::date as starts,null::date as through,null::int[] as positions
 from public.training_versions where owner_id=actor
 union all
 select t.seq,t.version,v.name,case when t.through is null then 'Activated' else 'Rescheduled' end,t.recorded_at,t.starts,t.through,t.positions
 from public.training_assignments t join public.training_versions v on v.owner_id=t.owner_id and v.seq=t.version where t.owner_id=actor
 order by seq desc limit 20 offset skip_count) r),'[]'),
 'week',(select jsonb_agg(jsonb_build_object('date',monday+i,'version',t.version,'assignment',t.seq,'name',v.name,
 'entity',v.entity,'source',t.positions[i+1],'day',v.days->t.positions[i+1]) order by i)
 from generate_series(0,6) i left join lateral
 (select * from public.training_assignments where owner_id=actor and starts<=monday+i and through is null order by starts desc,seq desc limit 1) regular on true
 left join lateral (select * from public.training_assignments z where z.owner_id=actor and z.starts<=monday+i
   and (z.seq=regular.seq or (z.seq>regular.seq and z.starts>=regular.starts and z.through>=monday+i))
   order by z.starts desc,z.seq desc limit 1) t on true
 left join public.training_versions v on v.owner_id=actor and v.seq=t.version));
end $$;
create function public.training_movements(ids text[]) returns jsonb language sql stable set search_path='' as $$
 select coalesce(jsonb_agg(m),'[]') from (
 select id,revision,name,equipment,metrics,primary_muscles,secondary_muscles,difficulty,laterality
 from public.exercises where not archived and id=any(ids) limit 30) m
$$;
revoke all on function public.training_movements(text[]) from public,anon;
grant execute on function public.training_movements(text[]) to authenticated;
revoke all on function public.training_read(jsonb),public.training_write(jsonb) from public,anon;
grant execute on function public.training_read(jsonb),public.training_write(jsonb) to authenticated;
commit;
