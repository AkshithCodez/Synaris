-- Destructive. Export custom and activity data first.
begin;
drop function public.browse_exercises(jsonb),public.exercise_detail(text),public.mark_exercise(text,text),public.write_custom_exercise(jsonb);
drop table public.exercise_activity, public.exercises;
drop function public.check_exercise_terms();
drop table public.exercise_terms;
commit;
