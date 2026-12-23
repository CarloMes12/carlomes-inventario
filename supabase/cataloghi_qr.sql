begin;
insert into storage.buckets(id,name,public) values ('cm-cataloghi','cm-cataloghi',false)
on conflict(id) do nothing;
drop policy if exists cm_cataloghi_upload on storage.objects;
create policy cm_cataloghi_upload on storage.objects for insert to authenticated
with check (bucket_id='cm-cataloghi' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists cm_cataloghi_read on storage.objects;
create policy cm_cataloghi_read on storage.objects for select to authenticated
using (bucket_id='cm-cataloghi' and (storage.foldername(name))[1]=(select auth.uid())::text);
commit;
