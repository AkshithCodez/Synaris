begin;

-- Additive, backwards-compatible extensibility columns for Phase 1H.1 master catalog.
-- All columns are nullable or defaulted so existing 54 starters, custom exercises,
-- workouts, plans, templates, favorites, and RLS policies remain unchanged.
alter table public.exercises
  add column if not exists slug text check (slug is null or slug ~ '^[a-z0-9-]{1,80}$'),
  add column if not exists movement_family text,
  add column if not exists animation_meta jsonb,
  add column if not exists provenance jsonb,
  add column if not exists translations jsonb,
  add column if not exists instructions_status text not null default 'pending'
    check (instructions_status in ('verified', 'pending_review', 'pending')),
  add column if not exists license_status text not null default 'permitted'
    check (license_status in ('permitted', 'requires_review', 'restricted'));

create index if not exists exercise_slug_idx
  on public.exercises(slug)
  where slug is not null and not archived;

create index if not exists exercise_movement_family_idx
  on public.exercises(movement_family)
  where movement_family is not null and not archived;

commit;
