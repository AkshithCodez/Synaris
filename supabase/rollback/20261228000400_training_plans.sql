begin;
drop function public.training_movements(text[]);
drop function public.training_read(jsonb),public.training_write(jsonb),public.training_day(jsonb,uuid);
drop table public.training_assignments,public.training_versions;
commit;
