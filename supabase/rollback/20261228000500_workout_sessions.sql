begin;
drop function public.workout_read(jsonb),public.workout_scores(jsonb),public.workout_write(jsonb),public.workout_begin(jsonb);
drop table public.workout_events,public.workout_revisions,public.workout_sessions;
commit;
