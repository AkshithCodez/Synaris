begin;
create table public.workout_sessions(
 owner_id uuid not null references public.fitness_profiles(id) on delete cascade,
 id uuid not null, started timestamptz not null default transaction_timestamp(),
 local_day date not null, zone text not null, commitment smallint check(commitment between 1 and 7),
 mode text not null check(mode in ('Scheduled','Freestyle','Template','Repeat')),
 plan_version int, assignment int, origin_session uuid, origin_revision int,
 planned jsonb not null check(jsonb_typeof(planned)='object'),
 calendar_type text,
 revision integer not null default 0 check(revision>=0),
 state text not null default 'active' check(state in ('active','completed','partial','discarded','deleted')),
 primary key(owner_id,id),
 foreign key(owner_id,plan_version) references public.training_versions(owner_id,seq),
 foreign key(owner_id,assignment) references public.training_assignments(owner_id,seq)
);
create unique index workout_open on public.workout_sessions(owner_id) where state='active';
create index workout_dates on public.workout_sessions(owner_id,local_day desc,started desc) where state in ('completed','partial');

create table public.workout_revisions(
 owner_id uuid not null, session_id uuid not null, revision int not null check(revision>0),
 command uuid not null, recorded timestamptz not null default clock_timestamp(),
 action text not null check(action in ('finish','correct','discard','delete')),
 actual jsonb not null, movements text[] not null, set_count int not null check(set_count>=0),
 primary key(owner_id,session_id,revision), unique(owner_id,command),
 foreign key(owner_id,session_id) references public.workout_sessions(owner_id,id) on delete cascade
);
create index workout_movement_lookup on public.workout_revisions using gin(movements);
alter table public.workout_sessions add foreign key(owner_id,origin_session,origin_revision)
 references public.workout_revisions(owner_id,session_id,revision) deferrable initially deferred;

create table public.workout_events(
 event_id uuid primary key default gen_random_uuid(), owner_id uuid not null, session_id uuid not null,
 revision int not null, event_type text not null check(event_type in ('workout.completed','workout.corrected','workout.deleted')),
 schema_version integer not null default 1, idempotency_key uuid not null,
 completed_at timestamptz not null, local_day date not null, assignment int, eligibility jsonb not null,
 created_at timestamptz not null default clock_timestamp(),
 unique(owner_id,idempotency_key),unique(owner_id,session_id,revision),
 foreign key(owner_id,session_id,revision) references public.workout_revisions(owner_id,session_id,revision) on delete cascade
);
create unique index workout_completion_once on public.workout_events(owner_id,session_id) where event_type='workout.completed';
alter table public.workout_sessions enable row level security;
alter table public.workout_revisions enable row level security;
alter table public.workout_events enable row level security;
revoke all on public.workout_sessions,public.workout_revisions,public.workout_events from public,anon,authenticated;
grant select on public.workout_sessions,public.workout_revisions to authenticated;
create policy workout_self on public.workout_sessions for select to authenticated using(owner_id=(select auth.uid()));
create policy workout_revision_self on public.workout_revisions for select to authenticated using(owner_id=(select auth.uid()));
-- No client policy on the internal outbox.

create function public.workout_begin(request jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid(); sid uuid:=(request->>'id')::uuid; mode_name text:=request->>'mode';
 s public.workout_sessions; original public.workout_sessions; zone_name text; localdate date;
 schedule jsonb; slot jsonb; plan jsonb; v int; a int; old jsonb; label text;
begin
 select zone into zone_name from public.fitness_profiles where id=actor for update;
 if zone_name is null or sid is null then raise exception 'Profile required';end if;
 select * into s from public.workout_sessions where owner_id=actor and id=sid;
 if found then
  if s.state='active' then return to_jsonb(s)-'owner_id';end if;
  raise exception 'Closed session' using errcode='PT409';
 end if;
 if exists(select from public.workout_sessions where owner_id=actor and state='active') then raise exception 'Already training' using errcode='PT409';end if;
 schedule:=public.training_read('{}');
 localdate:=(schedule->>'today')::date;
 slot:=schedule->'week'->(extract(isodow from localdate)::int-1);
 if mode_name='Scheduled' then
  plan:=slot->'day';a:=(slot->>'assignment')::int;v:=(slot->>'version')::int;
  if a is null or plan->>'type'='Rest' or a is distinct from (request->>'assignment')::int then raise exception 'Schedule changed';end if;
 elsif mode_name='Template' then
  v:=(request->>'version')::int;
  select t.days->0||jsonb_build_object('name',t.name) into plan from public.training_versions t
  where t.owner_id=actor and t.kind='workout' and t.seq=v and not t.archived
  and not exists(select from public.training_versions n where n.owner_id=actor and n.entity=t.entity and n.seq>t.seq);
 elsif mode_name='Repeat' then
  select * into original from public.workout_sessions where owner_id=actor and id=(request->>'origin')::uuid and state in ('completed','partial');
  if not found then raise exception 'Unavailable';end if;
  select actual into old from public.workout_revisions where owner_id=actor and session_id=original.id and revision=original.revision;
  select jsonb_build_object('name',old->'name','type',original.planned->'type','items',
   jsonb_agg(jsonb_build_object('ex',x->'ex','block',coalesce(performed->0->>'kind','Working'),'group',x->'group',
    'optional',false,'side',x->'ex'->>'laterality'='one','notes',x->'notes',
    'rx',jsonb_build_object('sets',jsonb_array_length(performed))||(performed->0->'values'),'previous',performed) order by ord))
  into plan from jsonb_array_elements(old->'items') with ordinality as j(x,ord)
  cross join lateral (select jsonb_agg(z order by n) performed from jsonb_array_elements(x->'sets') with ordinality y(z,n) where z->'done'='true') p
  where performed is not null;
 elsif mode_name='Freestyle' then
  label:=coalesce(nullif(trim(request->>'name'),''),'Freestyle');
  if length(label)>100 then raise exception 'Invalid name';end if;
  plan:=jsonb_build_object('name',label,'type','Train','items','[]'::jsonb);
 end if;
 if plan is null or jsonb_typeof(plan)<>'object' then raise exception 'Invalid source';end if;
 insert into public.workout_sessions(owner_id,id,local_day,zone,commitment,mode,plan_version,assignment,origin_session,origin_revision,planned,calendar_type)
 values(actor,sid,localdate,zone_name,(schedule->>'commitment')::int,mode_name,v,a,original.id,original.revision,plan,slot->'day'->>'type') returning * into s;
 return to_jsonb(s)-'owner_id';
end $$;

create function public.workout_write(request jsonb) returns integer language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid(); sid uuid:=(request->>'id')::uuid; cmd uuid:=(request->>'command')::uuid;
 op text:=request->>'op'; s public.workout_sessions; prior public.workout_revisions;
 data jsonb:=request->'actual'; x jsonb; z jsonb; vals jsonb; m jsonb; metrics text[]; allowed text[];
 k text; n numeric; clean jsonb:='[]'; sets jsonb; total int:=0; performed int;
 ids uuid[]:='{}'; origins int[]:='{}'; ref int; done boolean; partial boolean:=false; moves text[]:='{}';
 ending text; finished timestamptz; elapsed bigint; active_ms bigint; working int; work_count int:=0;
begin
 select * into s from public.workout_sessions where owner_id=actor and id=sid for update;
 if not found or cmd is null then raise exception 'Unavailable' using errcode='42501';end if;
 select * into prior from public.workout_revisions where owner_id=actor and command=cmd;
 if found then
  if prior.session_id=sid and prior.action=op then return prior.revision;end if;
  raise exception 'Command reused' using errcode='PT409';
 end if;
 if s.revision is distinct from (request->>'base')::int or
  ((s.state='active' and op in ('finish','discard')) or (s.state in ('completed','partial') and op in ('correct','delete'))) is not true
 then raise exception 'Workout changed' using errcode='PT409';end if;
 if op in ('finish','correct') then
  elapsed:=(data->>'elapsed')::bigint;active_ms:=(data->>'active')::bigint;
  if (octet_length(data::text)<=700000 and jsonb_typeof(data->'items')='array' and jsonb_array_length(data->'items') between 1 and 80
   and jsonb_typeof(data->'name')='string' and length(trim(data->>'name')) between 1 and 100
   and jsonb_typeof(data->'notes')='string' and length(data->>'notes')<=2000
   and active_ms between 0 and elapsed and elapsed between 0 and extract(epoch from (clock_timestamp()-s.started))*1000+60000) is not true
   then raise exception 'Invalid session';end if;
  if op='correct' then
   select * into prior from public.workout_revisions where owner_id=actor and session_id=sid and revision=s.revision;
   if elapsed<>(prior.actual->>'elapsed')::bigint then raise exception 'Cannot change end time';end if;
  end if;
  for x in select value from jsonb_array_elements(data->'items') loop
   ref:=(x->>'origin')::int;
   if (jsonb_typeof(x->'sets')='array' and jsonb_array_length(x->'sets')<=200 and jsonb_typeof(x->'skipped')='boolean'
    and jsonb_typeof(x->'notes')='string' and length(x->>'notes')<=1000 and jsonb_typeof(x->'group')='string' and length(x->>'group')<=40
    and (x->>'id')::uuid<>all(ids) and x->>'id' is not null) is not true then raise exception 'Invalid movement';end if;
   ids:=array_append(ids,(x->>'id')::uuid);
   if ref is not null then
    if ref<0 or ref>=jsonb_array_length(s.planned->'items') or ref=any(origins) then raise exception 'Invalid origin';end if;
    origins:=array_append(origins,ref);
   end if;
   m:=case when ref is not null then s.planned->'items'->ref->'ex' end;
   if (m->>'id') is distinct from x->'ex'->>'id' or m is null then
    m:=null;
    if op='correct' then
     select j->'ex' into m from jsonb_array_elements(prior.actual->'items') j where j->'ex'->>'id'=x->'ex'->>'id' and j->'id'=x->'id';
    end if;
    if m is null then
     select jsonb_build_object('id',e.id,'revision',e.revision,'name',e.name,'metrics',e.metrics,'equipment',e.equipment,
     'primary_muscles',e.primary_muscles,'secondary_muscles',e.secondary_muscles,'difficulty',e.difficulty,'laterality',e.laterality) into m
     from public.exercises e where e.id=x->'ex'->>'id' and e.revision=(x->'ex'->>'revision')::int and not e.archived
     and (e.owner_id=actor or (e.owner_id is null and e.verification='approved')) for share;
    end if;
   end if;
   if m is null then raise exception 'Unavailable exercise' using errcode='PT422';end if;
   metrics:=array(select jsonb_array_elements_text(m->'metrics'));
   allowed:=array_remove(metrics,'body')||array['rest','rpe'];
   if 'reps'=any(metrics) then allowed:=array_append(allowed,'rir');end if;
   if 'body'=any(metrics) then allowed:=allowed||array['added','assistance'];end if;
   if metrics && array['time','distance','pace','speed'] then allowed:=allowed||array['heart','intensity'];end if;
   sets:='[]';performed:=0;working:=0;
   for z in select value from jsonb_array_elements(x->'sets') loop
    vals:=z->'values';
    if (jsonb_typeof(vals)='object' and jsonb_typeof(z->'done')='boolean' and z->>'side' in ('Both','Left','Right')
    and jsonb_typeof(z->'kind')='string' and length(trim(z->>'kind')) between 1 and 40
    and (z->>'id')::uuid<>all(ids) and z->>'id' is not null) is not true then raise exception 'Invalid set';end if;
    ids:=array_append(ids,(z->>'id')::uuid);done:=(z->>'done')::boolean;
    for k in select jsonb_object_keys(vals) loop
     if not k=any(allowed) or jsonb_typeof(vals->k)<>'number' then raise exception 'Unsupported metric';end if;
     n:=(vals->>k)::numeric;
     if n<(case when k='incline' then -100 when k='rpe' then 1 else 0 end) or
      n>(case when k in ('rpe','rir') then 10 when k in ('intensity','incline') then 100 when k='heart' then 400 else 1000000 end)
      or (k in ('reps','heart') and trunc(n)<>n) or (k in ('pace','heart') and n=0) then raise exception 'Invalid metric';end if;
    end loop;
    if (vals?'assistance' and vals?|array['added','weight']) or
      (done and (x->'skipped'='true' or ('reps'=any(metrics) and coalesce((vals->>'reps')::numeric,0)<=0)
      or not exists(select from jsonb_each_text(vals) t where t.key=any(metrics) and t.key not in ('body','assistance','added','incline') and t.value::numeric>0)))
     then raise exception 'Missing or conflicting targets'; end if;
    if done then
     performed:=performed+1;
     if lower(trim(z->>'kind')) not in ('warm-up','warmup','warm up','cooldown','cool-down','cool down') then
      working:=working+1;work_count:=work_count+1;
     end if;
    end if;
    sets:=sets||jsonb_build_object('id',(z->>'id')::uuid,'kind',trim(z->>'kind'),'side',z->>'side','done',done,'values',vals);
   end loop;
   total:=total+performed;
   if performed>0 then moves:=array_append(moves,m->>'id');end if;
   if ref is not null and s.planned->'items'->ref->'optional'='false' and
    (case when s.planned->'items'->ref->>'block' in ('Warm-up','Cooldown') then performed else working end)
     <coalesce((s.planned->'items'->ref->'rx'->>'sets')::int,1) then partial:=true;end if;
   clean:=clean||jsonb_build_object('id',(x->>'id')::uuid,'ex',m,'origin',ref,'notes',x->'notes','skipped',x->'skipped','group',x->'group','sets',sets);
  end loop;
  if total<1 then raise exception 'No completed sets';end if;
  if exists(select from jsonb_array_elements(s.planned->'items') with ordinality t(item,i)
    where item->'optional'='false' and not (i-1)=any(origins)) then partial:=true;end if;
  ending:=case when partial or work_count=0 then 'partial' else 'completed' end;
  data:=jsonb_build_object('name',trim(data->>'name'),'notes',data->'notes','elapsed',elapsed,'active',active_ms,'items',clean);
 else
  ending:=case when op='discard' then 'discarded' else 'deleted' end;data:='{}';
 end if;
 update public.workout_sessions set revision=revision+1,state=ending where owner_id=actor and id=sid returning * into s;
 insert into public.workout_revisions(owner_id,session_id,revision,command,action,actual,movements,set_count)
 values(actor,sid,s.revision,cmd,op,data,moves,total);
 if op<>'discard' then
  if op='finish' then finished:=least(clock_timestamp(),s.started+elapsed*interval '1 millisecond');
  else select completed_at into finished from public.workout_events where owner_id=actor and session_id=sid and revision=1;end if;
  insert into public.workout_events(owner_id,session_id,revision,event_type,idempotency_key,completed_at,local_day,assignment,eligibility)
  values(actor,sid,s.revision,'workout.'||case op when 'finish' then 'completed' when 'correct' then 'corrected' else 'deleted' end,
   cmd,finished,s.local_day,s.assignment,jsonb_build_object('state',ending,'commitment',s.commitment,'planned',s.calendar_type,
   'activity',s.planned->'type','mode',s.mode,'completed_sets',total,'working_sets',work_count,'decision','unassessed'));
 end if;
 return s.revision;
end $$;

-- Scores are derived from the current revision. Lower-is-better scores use a negative sign.
create function public.workout_scores(items jsonb) returns table(exercise text,side_name text,category text,score numeric)
 language sql immutable set search_path='' as $$
 with facts as (
 select x->'ex'->>'id' eid,z->>'side' limb,x->'ex'->'metrics' metrics,
 case when not ((x->'ex'->'metrics') ?| array['body','assistance','speed','pace','incline']) then (v->>'weight')::numeric end w,(v->>'reps')::numeric reps,(v->>'time')::numeric seconds,
 (v->>'assistance')::numeric assist,(v->>'added')::numeric added,(v->>'distance')::numeric distance,
 (v->>'pace')::numeric pace,coalesce(v->>'incline','0') slope,coalesce(v->>'level','0') lvl
 from jsonb_array_elements(items) x cross join lateral jsonb_array_elements(x->'sets') z
 cross join lateral (select z->'values' v) vals
 where z->'done'='true' and lower(trim(z->>'kind')) not in ('warm-up','warmup','cooldown','warm up','cool down','cool-down')
 )
 select eid,limb,k,max(n) from facts cross join lateral (values
 ('Resistance kg',case when w>0 and reps>0 then w end),
 ('Set volume kg·reps',case when w>0 and reps>0 then w*reps end),
 ('Estimated 1RM kg',case when w>0 and reps between 2 and 10 then round(w*(1+reps/30),3) end),
 ('Single rep kg',case when reps=1 then w end),
 ('Reps at '||case when assist is not null then trim_scale(assist)||' kg assistance' when added is not null then trim_scale(added)||' kg added'
  when w is not null then trim_scale(w)||' kg' when metrics?'level' then 'level '||lvl when metrics?'body' then 'bodyweight' end,reps),
 ('Least assistance kg for '||reps||' reps',-assist),
 ('Duration sec',case when not(metrics?'weight') then seconds end),
 ('Cardio distance km',case when metrics?|array['pace','speed'] then distance end),
 ('Pace sec/km over '||trim_scale(distance)||' km · incline '||slope||' · level '||lvl,
 case when distance>0 and metrics?|array['pace','speed'] then -coalesce(seconds/distance,pace) end)
 ) scores(k,n) where k is not null and n is not null and (n<>0 or k like 'Least assistance%') group by eid,limb,k
$$;

create function public.workout_read(options jsonb) returns jsonb language plpgsql stable set search_path='' as $$
declare
 actor uuid:=auth.uid(); selected public.workout_sessions; prior jsonb; result jsonb; target uuid:=(options->>'id')::uuid;
 requested text[]; before_time timestamptz:='infinity'; candidate jsonb;
begin
 if actor is null then raise exception 'No account';end if;
 if target is not null then
  select * into selected from public.workout_sessions where owner_id=actor and id=target and state in ('completed','partial','active');
  if not found then return null;end if;
  if selected.revision>0 then
   select actual into candidate from public.workout_revisions where owner_id=actor and session_id=target and revision=selected.revision;
  end if;
  before_time:=selected.started;
  result:=jsonb_build_object('session',to_jsonb(selected)-'owner_id','actual',candidate);
  if options?'preview' then candidate:=options->'preview';end if;
  requested:=array(select distinct x->'ex'->>'id' from jsonb_array_elements(coalesce(candidate->'items',selected.planned->'items')) x limit 80);
  if options?'exercises' then requested:=array(select jsonb_array_elements_text(options->'exercises') limit 80);end if;
  with history as materialized (
   select s.started,s.local_day,r.actual from public.workout_sessions s join public.workout_revisions r
   on r.owner_id=s.owner_id and r.session_id=s.id and r.revision=s.revision
   where s.owner_id=actor and s.state in ('completed','partial') and s.started<before_time and r.movements && requested
  ), last_items as (
   select distinct on (i->'ex'->>'id') i->'ex'->>'id' id,local_day,i->'notes' notes,
   (select jsonb_agg(z order by ord) from jsonb_array_elements(i->'sets') with ordinality u(z,ord) where z->'done'='true') sets
   from history cross join lateral jsonb_array_elements(actual->'items') with ordinality p(i,pos)
   where i->'ex'->>'id'=any(requested) and i->'sets' @> '[{"done":true}]'
   order by i->'ex'->>'id',started desc,pos desc
  ), best as (
   select exercise,side_name,category,max(score) score from history cross join lateral public.workout_scores(actual->'items')
   where exercise=any(requested) group by 1,2,3
  ), marks as (select * from public.workout_scores(candidate->'items'))
  select jsonb_build_object('previous',coalesce((select jsonb_object_agg(id,l) from last_items l),'{}'),
   'records',coalesce((select jsonb_agg(b order by exercise,side_name,category) from best b),'[]'),
   'earned',coalesce((select jsonb_agg(m order by m.exercise,m.side_name,m.category) from marks m
    left join best b using(exercise,side_name,category) where b.score is null or m.score>b.score),'[]')) into prior;
  return result||prior;
 end if;
 select jsonb_build_object('open',(select id from public.workout_sessions where owner_id=actor and state='active'),
 'rows',coalesce((select jsonb_agg(row_data) from (
 select s.id,s.mode,s.state,s.local_day,s.revision,r.actual->>'name' as name,r.set_count,(r.actual->>'elapsed')::bigint elapsed
 from public.workout_sessions s join public.workout_revisions r on r.owner_id=s.owner_id and r.session_id=s.id and r.revision=s.revision
 where s.owner_id=actor and s.state in ('completed','partial')
 and (nullif(options->>'day','') is null or s.local_day=nullif(options->>'day','')::date)
 and (nullif(options->>'mode','') is null or s.mode=options->>'mode')
 and (nullif(options->>'exercise','') is null or exists(select from jsonb_array_elements(r.actual->'items') x
 where x->'sets' @> '[{"done":true}]' and strpos(lower(x->'ex'->>'name'),lower(options->>'exercise'))>0))
 order by s.local_day desc,s.started desc limit 12 offset greatest(0,least(100000,(coalesce(options->>'offset','0'))::int))) row_data),'[]')) into result;
 return result;
end $$;
revoke all on function public.workout_begin(jsonb),public.workout_write(jsonb),public.workout_scores(jsonb),public.workout_read(jsonb) from public,anon;
grant execute on function public.workout_begin(jsonb),public.workout_write(jsonb),public.workout_scores(jsonb),public.workout_read(jsonb) to authenticated;
commit;
