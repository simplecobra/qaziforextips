-- 33: Community pictures (23 Dec 2026): Supabase Storage needs a SELECT policy before a user can delete their own file.
drop policy if exists "cm own read" on storage.objects;
create policy "cm own read" on storage.objects for select to authenticated
  using (bucket_id = 'community' and (storage.foldername(name))[1] = auth.uid()::text);
