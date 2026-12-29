-- Apply only when privacy and enrollment policies are approved.
begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('synaris-progress-private','synaris-progress-private',false,2000000,array['image/jpeg']);
-- Restrictive even if another permissive policy grants general bucket access.
-- Only the server bridge can access this bucket. Never grant direct client upload.
create policy synaris_photo_isolation on storage.objects as restrictive for all to anon,authenticated
 using(bucket_id <> 'synaris-progress-private')
 with check(bucket_id <> 'synaris-progress-private');
commit;
