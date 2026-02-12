-- Allow authenticated admins to update ANY user profile
drop policy if exists "Admins can update any profile" on users;
create policy "Admins can update any profile" on users
  for update using (
    exists (
       select 1 from users 
       where id = auth.uid() 
       and role = 'admin'
    )
  );

-- Double check if authenticated users can view list of users
-- If this was missing, they can't even see the users to edit
drop policy if exists "Admins can view all profiles" on users;
create policy "Admins can view all profiles" on users
  for select using (
    exists (
       select 1 from users 
       where id = auth.uid() 
       and role = 'admin'
    )
  );
