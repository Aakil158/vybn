-- Fix infinite recursion by using a security definer function

-- 1. Create helper function to check admin status without triggering RLS
-- Security Definer means it runs with the privileges of the creator (likely postgres/superuser)
-- so it bypasses RLS on the users table itself.
create or replace function public.is_admin()
returns boolean
language plpgsql
security definer
as $$
begin
  return exists (
    select 1
    from public.users
    where id = auth.uid()
    and role = 'admin'
  );
end;
$$;

-- 2. Drop the problematic/recursive policies
drop policy if exists "Admins can update any profile" on users;
drop policy if exists "Admins can view all profiles" on users;

-- 3. Create correct policies using the helper function
create policy "Admins can update any profile" on users
  for update
  using ( public.is_admin() );

create policy "Admins can view all profiles" on users
  for select
  using ( public.is_admin() );
