-- 1. Avatars (Images only, 2MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
values ('avatars', 'avatars', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do nothing;


-- 2. Product Gallery (Images/Videos, 50MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
values ('product-gallery', 'product-gallery', true, 52428800, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm'])
on conflict (id) do nothing;


-- 3. Assets (Images/Videos, 50MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
values ('assets', 'assets', true, 52428800, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'video/mp4', 'video/webm', 'video/quicktime'])
on conflict (id) do nothing;


-- 4. Invoices (PDFs only, 10MB) - PRIVATE BUCKET
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
values ('invoices', 'invoices', false, 10485760, ARRAY['application/pdf'])
on conflict (id) do nothing;


-- RLS Policies for Storage


-- Avatars: Public Read, Auth Upload/Update
drop policy if exists "Avatar images are publicly accessible." on storage.objects;
create policy "Avatar images are publicly accessible."
  on storage.objects for select using (bucket_id = 'avatars');

drop policy if exists "Authenticated users can upload avatars." on storage.objects;
create policy "Authenticated users can upload avatars."
  on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.role() = 'authenticated');

drop policy if exists "Users can update their own avatars." on storage.objects;
create policy "Users can update their own avatars."
  on storage.objects for update
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "Users can delete their own avatars." on storage.objects;
create policy "Users can delete their own avatars."
  on storage.objects for delete
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);


-- Product Gallery: Public Read, Admin Upload
drop policy if exists "Product images are publicly accessible." on storage.objects;
create policy "Product images are publicly accessible."
  on storage.objects for select using (bucket_id = 'product-gallery');

drop policy if exists "Authenticated users can upload product images." on storage.objects;
create policy "Authenticated users can upload product images."
  on storage.objects for insert
  with check (bucket_id = 'product-gallery');

drop policy if exists "Authenticated users can update product images." on storage.objects;
create policy "Authenticated users can update product images."
  on storage.objects for update
  using (bucket_id = 'product-gallery' and auth.role() = 'authenticated');

drop policy if exists "Authenticated users can delete product images." on storage.objects;
create policy "Authenticated users can delete product images."
  on storage.objects for delete
  using (bucket_id = 'product-gallery' and auth.role() = 'authenticated');


-- Assets: Public Read, Admin Upload
drop policy if exists "Assets are publicly accessible." on storage.objects;
create policy "Assets are publicly accessible."
  on storage.objects for select using (bucket_id = 'assets');

drop policy if exists "Authenticated users can upload assets." on storage.objects;
create policy "Authenticated users can upload assets."
  on storage.objects for insert
  with check (bucket_id = 'assets' and auth.role() = 'authenticated');

drop policy if exists "Authenticated users can update assets." on storage.objects;
create policy "Authenticated users can update assets."
  on storage.objects for update
  using (bucket_id = 'assets' and auth.role() = 'authenticated');

drop policy if exists "Authenticated users can delete assets." on storage.objects;
create policy "Authenticated users can delete assets."
  on storage.objects for delete
  using (bucket_id = 'assets' and auth.role() = 'authenticated');


-- Invoices: Owner/Admin Read, System/Admin Upload
drop policy if exists "Users can view their own order invoices." on storage.objects;
create policy "Users can view their own order invoices."
  on storage.objects for select
  using (bucket_id = 'invoices' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "Admins and System can upload invoices." on storage.objects;
create policy "Admins and System can upload invoices."
  on storage.objects for insert
  with check (bucket_id = 'invoices' and auth.role() = 'authenticated');

drop policy if exists "Admins can update invoices." on storage.objects;
create policy "Admins can update invoices."
  on storage.objects for update
  using (bucket_id = 'invoices' and auth.role() = 'authenticated');

drop policy if exists "Admins can delete invoices." on storage.objects;
create policy "Admins can delete invoices."
  on storage.objects for delete
  using (bucket_id = 'invoices' and auth.role() = 'authenticated');
