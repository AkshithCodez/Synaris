begin;
create table public.body_logs (
 owner_id uuid not null references public.fitness_profiles(id) on delete cascade,
 id uuid not null default gen_random_uuid(),
 measured timestamptz not null, revision int not null default 1 check(revision>0),
 reading jsonb not null check(jsonb_typeof(reading)='object' and reading<>'{}'),
 notes text not null default '' check(length(notes)<=1000),
 source text not null default 'Manual' check(source in ('Onboarding','Profile','Imported profile','Manual')),
 primary key(owner_id,id)
);
create index body_chronology on public.body_logs(owner_id,measured desc,id desc);
create table public.personal_targets(
 owner_id uuid not null references public.fitness_profiles(id) on delete cascade,
 exercise text not null references public.exercises(id),
 version int not null check(version>0), limb text not null check(limb in ('Both','Left','Right')),
 metric text not null check(metric in ('weight','reps','added','distance','time')),
 goal numeric not null check(goal>0 and goal<=1000000 and (metric<>'reps' or goal=trunc(goal))),
 primary key(owner_id,exercise,version,limb,metric)
);
alter table public.body_logs enable row level security;
alter table public.personal_targets enable row level security;
revoke all on public.body_logs,public.personal_targets from public,anon,authenticated;
grant select on public.body_logs,public.personal_targets to authenticated;
create policy body_self on public.body_logs for select to authenticated using(owner_id=(select auth.uid()));
create policy targets_self on public.personal_targets for select to authenticated using(owner_id=(select auth.uid()));

-- Earlier profile changes cannot be reconstructed.
insert into public.body_logs(owner_id,measured,reading,source)
select id,case when revision=1 then completed_at else now() end,jsonb_build_object('weight',weight_kg),
 case when revision=1 then 'Onboarding' else 'Imported profile' end from public.fitness_profiles;

create function public.capture_weight() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' or (old.weight_kg is distinct from new.weight_kg and
   new.weight_kg is distinct from (select (reading->>'weight')::numeric from public.body_logs
     where owner_id=new.id and reading?'weight' order by measured desc,id desc limit 1)) then
   insert into public.body_logs(owner_id,measured,reading,source) values(new.id,
    case when tg_op='INSERT' then new.completed_at else clock_timestamp() end,jsonb_build_object('weight',new.weight_kg),
    case when tg_op='INSERT' then 'Onboarding' else 'Profile' end);
 end if;
 return new;
end $$;
revoke all on function public.capture_weight() from public,anon,authenticated;
create trigger record_profile_weight after insert or update of weight_kg on public.fitness_profiles
 for each row execute function public.capture_weight();

create function public.progress_write(payload jsonb) returns void language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid(); op text:=payload->>'op'; z text; at_time timestamptz; new_weight numeric;
 k text; v numeric; data jsonb:=payload->'reading'; entry uuid:=(payload->>'id')::uuid;
 eid text:=payload->>'exercise'; ver int:=(payload->>'version')::int; side_name text:=payload->>'limb'; field text:=payload->>'metric';
begin
 perform from public.profiles where id=actor for update;
 select zone into z from public.fitness_profiles where id=actor for update;
 if not found or octet_length(payload::text)>12000 then raise insufficient_privilege;end if;
 if op='targetWeight' then
  if (payload->>'profileRevision')::int is distinct from (select revision from public.fitness_profiles where id=actor) then raise exception 'Reload' using errcode='PT409';end if;
  if not(payload?'goal') then raise check_violation;end if;
  update public.fitness_profiles set target_kg=(payload->>'goal')::numeric,revision=revision+1 where id=actor;
  return;
 elsif op='target' then
  if payload->'goal'='null' then
   delete from public.personal_targets where owner_id=actor and exercise=eid and version=ver and limb=side_name and metric=field;
   return;
  end if;
  if not exists(select from public.workout_sessions s join public.workout_revisions r on r.owner_id=s.owner_id and r.session_id=s.id and r.revision=s.revision
    cross join lateral jsonb_array_elements(r.actual->'items') i
    where s.owner_id=actor and s.state in ('completed','partial') and r.movements @> array[eid]
    and i->'ex'->>'id'=eid and (i->'ex'->>'revision')::int=ver
    and (i->'ex'->'metrics'?field or (field='added' and i->'ex'->'metrics'?'body'))
    and i->'sets' @> jsonb_build_array(jsonb_build_object('done',true,'side',side_name))) then raise check_violation;end if;
  insert into public.personal_targets values(actor,eid,ver,side_name,field,(payload->>'goal')::numeric)
   on conflict(owner_id,exercise,version,limb,metric) do update set goal=excluded.goal;
  return;
 elsif op='delete' then
  delete from public.body_logs where owner_id=actor and id=entry and revision=(payload->>'revision')::int;
  if not found then raise exception 'Stale reading' using errcode='PT409';end if;
 elsif op='measure' then
  if (jsonb_typeof(data)='object' and data<>'{}' and (payload->>'time')~'^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}(:[0-9]{2})?$') is not true then raise check_violation;end if;
  at_time:=(payload->>'time')::timestamp at time zone z;
  if at_time>clock_timestamp() or at_time<'1900-01-01' or (at_time at time zone z)<>(payload->>'time')::timestamp then raise check_violation;end if;
  for k in select jsonb_object_keys(data) loop
   if k not in ('weight','fat','neck','shoulders','chest','waist','hips','leftArm','rightArm','leftForearm','rightForearm','leftThigh','rightThigh','leftCalf','rightCalf')
    or jsonb_typeof(data->k)<>'number' then raise check_violation;end if;
   v:=(data->>k)::numeric;
   if (k='weight' and v not between 10 and 700) or (k='fat' and v not between 0 and 100)
    or v>700 or (k<>'fat' and v<0.01) then raise check_violation;end if;
   data:=jsonb_set(data,array[k],to_jsonb(round(v,2)));
  end loop;
  if entry is null then
   insert into public.body_logs(owner_id,measured,reading,notes) values(actor,at_time,data,coalesce(payload->>'notes',''));
  else
   update public.body_logs set measured=case when date_trunc('second',measured at time zone z)=(payload->>'time')::timestamp then measured else at_time end,
    reading=data,notes=coalesce(payload->>'notes',''),revision=revision+1
    where owner_id=actor and id=entry and revision=(payload->>'revision')::int;
   if not found then raise exception 'Stale reading' using errcode='PT409';end if;
  end if;
 else raise check_violation;
 end if;
 select (reading->>'weight')::numeric into new_weight from public.body_logs
 where owner_id=actor and reading?'weight' order by measured desc,id desc limit 1;
 update public.fitness_profiles set weight_kg=new_weight,revision=revision+1
 where id=actor and new_weight is not null and weight_kg<>new_weight;
end $$;

-- Single statement snapshot. Project the owner’s current revisions, excluding workout notes and unfinished sets.
create function public.progress_read() returns jsonb language sql stable set search_path='' as $$
with me as (select * from public.fitness_profiles where id=(select auth.uid())),
 history as materialized (
  select s.id,s.local_day,s.started,s.mode,s.state,s.revision,r.actual
  from public.workout_sessions s join public.workout_revisions r on r.owner_id=s.owner_id and r.session_id=s.id and r.revision=s.revision
  where s.owner_id=(select auth.uid()) and s.state in ('completed','partial')
 ), marks as (
  select h.id,h.local_day as day,sc.*,max(score) over(partition by exercise,side_name,category order by started range between unbounded preceding and interval '1 microsecond' preceding) as previous
  from history h cross join lateral public.workout_scores(h.actual->'items') sc
 ), runs as (
  select h.id,h.local_day as day,h.started,h.mode,h.state,h.revision,h.actual->>'name' as name,(h.actual->>'elapsed')::bigint elapsed,
   (select jsonb_agg(jsonb_build_object('ex',x->'ex','sets',(
    select jsonb_agg(jsonb_build_object('kind',s->'kind','side',s->'side','values',s->'values')) from jsonb_array_elements(x->'sets') s where s->'done'='true'
   ))) from jsonb_array_elements(h.actual->'items') x where x->'sets' @> '[{"done":true}]') as items
  from history h
 ), assigned as (select seq,version,starts,through,positions from public.training_assignments where owner_id=(select auth.uid())),
 plans as (select seq,(select jsonb_agg(jsonb_build_object('type',d->'type','name',d->'name','items',
  coalesce((select jsonb_agg(jsonb_build_object('ex',i->'ex','side',i->'side','block',i->'block','rx',i->'rx')) from jsonb_array_elements(d->'items') i),'[]')) order by ord)
   from jsonb_array_elements(days) with ordinality t(d,ord)) days
  from public.training_versions where owner_id=(select auth.uid()) and seq in (select version from assigned))
 select jsonb_build_object(
 'today',(now() at time zone me.zone)::date,'time',to_char(now() at time zone me.zone,'YYYY-MM-DD"T"HH24:MI:SS'),
 'zone',me.zone,'units',me.units,'goals',me.goals,'weight',me.weight_kg,'target',me.target_kg,'profileRevision',me.revision,
 'logs',coalesce((select jsonb_agg(jsonb_build_object('id',id,'time',to_char(measured at time zone me.zone,'YYYY-MM-DD"T"HH24:MI:SS'),
 'reading',reading,'notes',notes,'source',source,'revision',revision) order by measured desc,id desc) from public.body_logs where owner_id=me.id),'[]'),
 'targets',coalesce((select jsonb_agg(to_jsonb(g)-'owner_id') from public.personal_targets g where owner_id=me.id),'[]'),
 'sessions',coalesce((select jsonb_agg(r order by started,id) from runs r),'[]'),
 'marks',coalesce((select jsonb_agg(m order by day,id,category) from marks m),'[]'),
 'commitments',coalesce((select jsonb_agg(jsonb_build_object('start',starts_on,'days',days) order by starts_on desc) from public.weekly_commitments where owner_id=me.id),'[]'),
 'assignments',coalesce((select jsonb_agg(a order by starts desc,seq desc) from assigned a),'[]'),
 'plans',coalesce((select jsonb_object_agg(seq,days) from plans),'{}')
 ) from me
$$;
revoke all on function public.progress_read(),public.progress_write(jsonb) from public,anon;
grant execute on function public.progress_read(),public.progress_write(jsonb) to authenticated;
commit;

