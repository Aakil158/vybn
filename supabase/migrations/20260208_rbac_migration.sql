-- Migration: Consolidate User Roles
-- Description: Move role management to `users` table, drop `roles` and `user_roles` tables.

BEGIN;

-- 1. Add `role` column to `users` table
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS role text DEFAULT 'customer' CHECK (role IN ('customer', 'admin', 'seller', 'blogger'));

-- 2. Migrate data from `user_type` to `role`
-- Since `user_type` already has the correct values, we can copy them.
UPDATE public.users SET role = user_type;

-- 3. Drop `user_type` column
ALTER TABLE public.users DROP COLUMN IF EXISTS user_type;

-- 4. Drop `user_roles` and `roles` tables
DROP TABLE IF EXISTS public.user_roles;
DROP TABLE IF EXISTS public.roles;

-- 5. Update `handle_new_user` function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, phone, role, referral_code, created_at, updated_at)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', ''),
    COALESCE(new.raw_user_meta_data->>'phone_number', new.phone),
    'customer', -- Default role
    public.generate_referral_code(),
    now(),
    now()
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMIT;
