-- Public bucket for approved/preview vehicle photos
insert into storage.buckets (id, name, public)
values ('vehicle-images', 'vehicle-images', true)
on conflict (id) do nothing;

-- Private bucket for ownership proofs, registrations & trade licences
insert into storage.buckets (id, name, public)
values ('private-documents', 'private-documents', false)
on conflict (id) do nothing;

-- Public read access for vehicle images
create policy "Public read vehicle-images"
  on storage.objects for select
  using (bucket_id = 'vehicle-images');

-- Authenticated users upload to their own folder in vehicle-images
create policy "Authenticated upload vehicle-images"
  on storage.objects for insert
  with check (
    bucket_id = 'vehicle-images'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Private documents: ONLY owner or admin can read
create policy "Owner or admin read private-documents"
  on storage.objects for select
  using (
    bucket_id = 'private-documents'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );

create policy "Authenticated upload private-documents"
  on storage.objects for insert
  with check (
    bucket_id = 'private-documents'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );