begin;

drop index if exists public.exercise_movement_family_idx;
drop index if exists public.exercise_slug_idx;

alter table public.exercises
  drop column if exists license_status,
  drop column if exists instructions_status,
  drop column if exists translations,
  drop column if exists provenance,
  drop column if exists animation_meta,
  drop column if exists movement_family,
  drop column if exists slug;

commit;
