begin;
drop function public.device_read(boolean),public.device_apply(jsonb);
drop table public.sync_receipts, public.recovery_entries;
alter table public.workout_sessions drop column client_started,drop column received_at;
commit;
