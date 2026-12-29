begin;

alter table public.profiles
  add column username text check (username ~ '^[a-z][a-z0-9_]{2,23}$'),
  add column discoverable boolean not null default false,
  add constraint profile_identity_complete check
    (not discoverable or (username is not null and display_name is not null));
create unique index profiles_username_unique on public.profiles(username) where username is not null;
-- All edits now share the same version, including identity and visibility.
revoke update(display_name) on public.profiles from authenticated;
drop policy edit_own_name on public.profiles;

create table public.fitness_profiles (
  id uuid primary key references public.profiles(id) on delete cascade,
  age smallint not null check(age between 13 and 120),
  height_cm numeric(6,2) not null check(height_cm between 50 and 300),
  weight_kg numeric(6,2) not null check(weight_kg between 10 and 700),
  target_kg numeric(6,2) check(target_kg between 10 and 700),
  units text not null check(units in ('metric','imperial')),
  goals text[] not null check(cardinality(goals) between 1 and 7 and goals <@
    array['Fat loss','Muscle gain','Body recomposition','Strength','Endurance','Maintenance','General fitness']
    and not (goals @> array['Maintenance'] and goals && array['Fat loss','Muscle gain'])),
  experience text not null check(experience in ('Beginner','Intermediate','Advanced')),
  duration_min smallint not null check(duration_min between 5 and 300),
  equipment text[] not null check(cardinality(equipment) between 1 and 12 and equipment <@
    array['Bodyweight','Dumbbell','Barbell','Cable','Machine','Smith machine','Kettlebell','Resistance band','Mat','Pull-up bar','Cardio equipment','Other']),
  diet text not null check(diet in ('No preference','Vegetarian','Vegan','Eggetarian','Non-vegetarian','Other')),
  food_restrictions text not null check(char_length(food_restrictions)<=500),
  allergies text not null check(char_length(allergies)<=500),
  exercise_restrictions text not null check(char_length(exercise_restrictions)<=500),
  injuries text not null check(char_length(injuries)<=500),
  zone text not null,
  completed_at timestamptz not null default now(),
  revision integer not null default 1 check(revision>0)
);

-- Effective-dated changes, not a mutable goal on every past week.
create table public.weekly_commitments (
  owner_id uuid not null references public.fitness_profiles(id) on delete cascade,
  starts_on date not null check(extract(isodow from starts_on)=1),
  days smallint not null check(days between 3 and 7),
  primary key(owner_id,starts_on)
);

alter table public.fitness_profiles enable row level security;
alter table public.weekly_commitments enable row level security;
revoke all on public.fitness_profiles, public.weekly_commitments from public, anon, authenticated;
grant select on public.fitness_profiles, public.weekly_commitments to authenticated;
create policy read_own_fitness on public.fitness_profiles for select to authenticated
  using(id=(select auth.uid()));
create policy read_own_commitments on public.weekly_commitments for select to authenticated
  using(owner_id=(select auth.uid()));

create function public.my_fitness_profile() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('username',p.username,'display_name',p.display_name,
    'discoverable',p.discoverable,'revision',coalesce(f.revision,0),
    'fitness',to_jsonb(f)-'id','current_days',c.days,'next_days',n.days,'next_week',w.monday+7)
  from public.profiles p
  left join public.fitness_profiles f on f.id=p.id
  cross join lateral (select date_trunc('week',now() at time zone f.zone)::date as monday) w
  left join lateral (select days from public.weekly_commitments
    where owner_id=p.id and starts_on<=w.monday order by starts_on desc limit 1) c on true
  left join public.weekly_commitments n on n.owner_id=p.id and n.starts_on=w.monday+7
  where p.id=auth.uid()
$$;

-- Opt-in exact username lookup for signed-in members. No list or private join.
create function public.find_member(handle text) returns table(username text,display_name text)
language sql stable security definer set search_path = '' as $$
  select p.username,p.display_name from public.profiles p
   where auth.uid() is not null and p.discoverable and p.username=lower(btrim(handle))
$$;

create function public.save_fitness_profile(payload jsonb, expected_revision integer)
returns void language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  saved_zone text;
  old_revision integer;
  monday date;
  requested_days integer := (payload->>'days')::integer;
  selected_goals text[];
  selected_equipment text[];
begin
  if actor is null then raise insufficient_privilege; end if;
  perform 1 from public.profiles where id=actor for update;
  if not found then raise insufficient_privilege; end if;
  select revision,zone into old_revision,saved_zone from public.fitness_profiles where id=actor;
  if coalesce(old_revision,0) is distinct from expected_revision then
    raise exception 'stale profile' using errcode='PT409';
  end if;
  if saved_zone is null then
    saved_zone := payload->>'zone';
    if not exists (select from pg_catalog.pg_timezone_names where name=saved_zone)
      then raise check_violation; end if;
  end if;
  monday := date_trunc('week',now() at time zone saved_zone)::date;
  if payload->>'username' is null or payload->>'display_name' is null or
    jsonb_typeof(payload->'discoverable') is distinct from 'boolean' then raise check_violation; end if;

  update public.profiles set username=lower(btrim(payload->>'username')),
    display_name=btrim(payload->>'display_name'), discoverable=(payload->>'discoverable')::boolean
    where id=actor;
  selected_goals := array(select distinct value from jsonb_array_elements_text(payload->'goals') order by value);
  selected_equipment := array(select distinct value from jsonb_array_elements_text(payload->'equipment') order by value);
  insert into public.fitness_profiles as f
    (id,age,height_cm,weight_kg,target_kg,units,goals,experience,duration_min,equipment,diet,
     food_restrictions,allergies,exercise_restrictions,injuries,zone)
  values (actor,(payload->>'age')::integer,(payload->>'height_cm')::numeric,
    (payload->>'weight_kg')::numeric,(payload->>'target_kg')::numeric,payload->>'units',
    selected_goals,payload->>'experience',(payload->>'duration_min')::integer,selected_equipment,
    payload->>'diet',payload->>'food_restrictions',payload->>'allergies',
    payload->>'exercise_restrictions',payload->>'injuries',saved_zone)
  on conflict(id) do update set
    age=excluded.age,height_cm=excluded.height_cm,weight_kg=excluded.weight_kg,target_kg=excluded.target_kg,
    units=excluded.units,goals=excluded.goals,experience=excluded.experience,
    duration_min=excluded.duration_min,equipment=excluded.equipment,diet=excluded.diet,
    food_restrictions=excluded.food_restrictions,allergies=excluded.allergies,
    exercise_restrictions=excluded.exercise_restrictions,injuries=excluded.injuries,revision=f.revision+1;

  if old_revision is null then
    insert into public.weekly_commitments values(actor,monday,requested_days);
  elsif requested_days=(select days from public.weekly_commitments where owner_id=actor
      and starts_on<=monday order by starts_on desc limit 1) then
    delete from public.weekly_commitments where owner_id=actor and starts_on=monday+7;
  else
    insert into public.weekly_commitments values(actor,monday+7,requested_days)
    on conflict(owner_id,starts_on) do update set days=excluded.days;
  end if;
end;
$$;
revoke all on function public.my_fitness_profile(),public.find_member(text),public.save_fitness_profile(jsonb,integer)
  from public,anon,authenticated;
grant execute on function public.my_fitness_profile(),public.find_member(text),public.save_fitness_profile(jsonb,integer)
  to authenticated;
commit;
