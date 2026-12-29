begin;
alter table public.workout_sessions add column client_started timestamptz, add column received_at timestamptz;
-- Existing sessions predate reception tracking.
alter table public.workout_sessions alter column received_at set default clock_timestamp();
create table public.recovery_entries(
 owner_id uuid not null references public.fitness_profiles(id) on delete cascade,
 day date not null, id uuid not null, revision int not null check(revision>0),
 answers jsonb not null check(jsonb_typeof(answers)='object'),
 notes text not null check(length(notes)<=1000), recorded timestamptz not null default clock_timestamp(),
 primary key(owner_id,day), unique(owner_id,id)
);
create table public.sync_receipts(
 owner_id uuid not null references public.fitness_profiles(id) on delete cascade,
 command uuid not null, fingerprint bytea not null, received timestamptz not null default clock_timestamp(),
 primary key(owner_id,command)
);
alter table public.recovery_entries enable row level security;
alter table public.sync_receipts enable row level security;
revoke all on public.recovery_entries,public.sync_receipts from public,anon,authenticated;
grant select on public.recovery_entries to authenticated;
create policy recovery_self on public.recovery_entries for select to authenticated using(owner_id=(select auth.uid()));

create function public.device_read(full_cache boolean) returns jsonb language plpgsql stable set search_path='' as $$
declare actor uuid:=auth.uid(); h jsonb; s jsonb; result jsonb; z text;
begin
 select zone into z from public.fitness_profiles where id=actor;
 if z is null then raise insufficient_privilege;end if;
 result:=jsonb_build_object('owner',actor,'zone',z,'recovery',coalesce((select jsonb_agg(to_jsonb(r)-'owner_id' order by day desc) from public.recovery_entries r where owner_id=actor),'[]'));
 if not full_cache then return result;end if;
 h:=public.workout_read('{}');s:=public.training_read('{}');
 return result||jsonb_build_object(
 'fitness',(select jsonb_build_object('experience',experience,'duration_min',duration_min,'units',units,'zone',zone,'equipment',equipment,
 'injuries',case when coalesce(injuries,'')<>'' then 'Review' else '' end,'exercise_restrictions',case when coalesce(exercise_restrictions,'')<>'' then 'Review' else '' end) from public.fitness_profiles where id=actor),
 'schedule',s,'nextWeek',public.training_read(jsonb_build_object('week',(s->>'monday')::date+7))->'week',
 'history',h,'progress',public.progress_read(),
 'details',coalesce((select jsonb_object_agg(x->>'id',public.workout_read(jsonb_build_object('id',x->>'id'))) from jsonb_array_elements(h->'rows') x),'{}'),
 'templates',coalesce((select jsonb_agg(t||jsonb_build_object('day',v.days->0||jsonb_build_object('name',v.name))) from jsonb_array_elements(public.training_read('{"templates":true}')->'templates') t join public.training_versions v on v.owner_id=actor and v.seq=(t->>'seq')::int),'[]'),
 'catalog',coalesce((select jsonb_agg(public.exercise_detail(q.id)||jsonb_build_object('recent',q.viewed_at is not null)) from (
 select e.id,a.viewed_at from public.exercises e left join public.exercise_activity a on a.owner_id=actor and a.exercise_id=e.id
 where not e.archived order by a.favorite desc nulls last,(e.owner_id is not null) desc,a.viewed_at desc nulls last,e.id limit 180) q),'[]'));
end $$;

create function public.device_apply(packet jsonb) returns boolean language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); cmd uuid:=(packet->>'id')::uuid; payload jsonb:=packet->'payload'; kind text:=packet->>'kind';
 fp bytea:=sha256(convert_to(packet::text,'UTF8')); seen bytea; z text; d date; k text; n numeric;
 sid uuid:=(packet->>'entity')::uuid; base int:=(packet->>'base')::int; snap jsonb:=packet->'start';
 mode_name text:=snap->>'mode'; v int; a int; plan jsonb; tm timestamptz; src public.workout_sessions; old jsonb; values_in jsonb:=payload->'answers';
begin
 perform from public.profiles where id=actor for update;
 select zone into z from public.fitness_profiles where id=actor for update;
 if (z is not null and cmd is not null and sid is not null and packet->>'owner'=actor::text and packet->>'schema'='1'
 and base>=0 and jsonb_typeof(payload)='object' and octet_length(packet::text)<=2500000) is not true then raise insufficient_privilege;end if;
 select fingerprint into seen from public.sync_receipts where owner_id=actor and command=cmd;
 if found then
  if seen<>fp then raise exception 'Reused key' using errcode='PT409';end if;
  return true;
 end if;
 if kind='recovery' then
  d:=(payload->>'day')::date;
  if (d between '1900-01-01' and (now() at time zone z)::date and payload->>'op' in ('save','delete')) is not true then raise check_violation;end if;
  if payload->>'op'='delete' then
   delete from public.recovery_entries where owner_id=actor and day=d and id=sid and revision=base;
   if not found then raise exception 'Stale entry' using errcode='PT409';end if;
  else
   if (jsonb_typeof(values_in)='object' and jsonb_typeof(payload->'notes')='string' and (values_in<>'{}' or length(trim(payload->>'notes'))>0)) is not true then raise check_violation;end if;
   for k in select jsonb_object_keys(values_in) loop
    n:=(values_in->>k)::numeric;
    if jsonb_typeof(values_in->k)<>'number' or k not in ('sleep','quality','energy','soreness','fatigue','stress','readiness')
     or (k='sleep' and n not between 0 and 24) or (k<>'sleep' and (n not between 1 and 5 or n<>trunc(n))) then raise check_violation;end if;
   end loop;
   if base=0 then
    insert into public.recovery_entries(owner_id,day,id,revision,answers,notes) values(actor,d,sid,1,values_in,payload->>'notes');
   else
    update public.recovery_entries set answers=values_in,notes=payload->>'notes',revision=revision+1,recorded=clock_timestamp()
     where owner_id=actor and day=d and id=sid and revision=base;
    if not found then raise exception 'Stale entry' using errcode='PT409';end if;
   end if;
  end if;
 elsif kind='measurement' then
  if (payload->>'op' in ('measure','delete') and ((base=0 and payload->>'id' is null and payload->>'op'='measure')
   or (base>0 and payload->>'id'=sid::text and (payload->>'revision')::int=base))) is not true then raise check_violation;end if;
  if payload->>'zone' is distinct from z then raise exception 'Zone changed' using errcode='PT409';end if;
  perform public.progress_write(payload);
 elsif kind='workout' then
  if (payload->>'command'=cmd::text and payload->>'id'=sid::text and (payload->>'base')::int=base and payload->>'op' in ('finish','correct','discard','delete')) is not true then raise check_violation;end if;
  if snap is not null then
   tm:=(snap->>'started')::timestamptz; d:=(tm at time zone z)::date;
   if (base=0 and payload->>'op'='finish' and tm between '1900-01-01' and clock_timestamp()+interval '1 minute'
    and snap->>'zone'=z and (snap->>'local_day')::date=d) is not true then raise exception 'Start mismatch' using errcode='PT409';end if;
   v:=(snap->>'plan_version')::int;a:=(snap->>'assignment')::int;
   if mode_name='Scheduled' then
    select t.days->b.positions[extract(isodow from d)::int] into plan from public.training_assignments b
     join public.training_versions t on b.owner_id=t.owner_id and b.version=t.seq
     where b.owner_id=actor and b.seq=a and t.seq=v and b.starts<=d and (b.through is null or b.through>=d);
    if plan->>'type'='Rest' then raise check_violation;end if;
   elsif mode_name='Template' then
    a:=null;
    select t.days->0||jsonb_build_object('name',t.name) into plan from public.training_versions t where t.owner_id=actor and t.seq=v and t.kind='workout' and not t.archived;
   elsif mode_name='Freestyle' then
    v:=null;a:=null;plan:='{"name":"Freestyle","type":"Train","items":[]}';
   elsif mode_name='Repeat' then
    v:=null;a:=null;
    select * into src from public.workout_sessions where owner_id=actor and id=(snap->>'origin_session')::uuid and revision=(snap->>'origin_revision')::int and state in ('completed','partial');
    if not found then raise exception 'Source changed' using errcode='PT409';end if;
    select actual into old from public.workout_revisions where owner_id=actor and session_id=src.id and revision=src.revision;
    select jsonb_build_object('name',old->'name','type',src.planned->'type','items',
   jsonb_agg(jsonb_build_object('ex',x->'ex','block',coalesce(performed->0->>'kind','Working'),'group',x->'group',
    'optional',false,'side',x->'ex'->>'laterality'='one','notes',x->'notes',
    'rx',jsonb_build_object('sets',jsonb_array_length(performed))||(performed->0->'values'),'previous',performed) order by ord))
  into plan from jsonb_array_elements(old->'items') with ordinality as j(x,ord)
  cross join lateral (select jsonb_agg(y.z order by y.n) performed from jsonb_array_elements(x->'sets') with ordinality y(z,n) where y.z->'done'='true') p
  where performed is not null;
   end if;
   if plan is null or plan is distinct from snap->'planned' then raise exception 'Source mismatch' using errcode='PT409';end if;
   insert into public.workout_sessions(owner_id,id,started,client_started,local_day,zone,commitment,mode,plan_version,assignment,origin_session,origin_revision,planned,calendar_type)
    values(actor,sid,tm,tm,d,z,(select days from public.weekly_commitments where owner_id=actor and starts_on<=d order by starts_on desc limit 1),mode_name,v,a,src.id,src.revision,plan,case when a is not null then plan->>'type' end);
  end if;
  perform public.workout_write(payload);
 else raise check_violation;
 end if;
 insert into public.sync_receipts(owner_id,command,fingerprint) values(actor,cmd,fp);
 return true;
exception when unique_violation then raise exception 'Review concurrent changes' using errcode='PT409';
end $$;
revoke all on function public.device_read(boolean),public.device_apply(jsonb) from public,anon;
grant execute on function public.device_read(boolean),public.device_apply(jsonb) to authenticated;
commit;


