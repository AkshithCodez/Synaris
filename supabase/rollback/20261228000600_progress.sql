begin;
drop trigger record_profile_weight on public.fitness_profiles;
drop function public.capture_weight(),public.progress_read(),public.progress_write(jsonb);
drop table public.personal_targets,public.body_logs;
commit;
