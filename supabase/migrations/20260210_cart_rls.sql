-- Enable RLS
alter table cart enable row level security;

-- Policy: Users can view/manage their own cart
drop policy if exists "Users can manage their own cart" on cart;
create policy "Users can manage their own cart" on cart
  for all using (auth.uid() = user_id);

-- Note: Guest access is handled via Server Actions using the Service Role (Admin) client.
-- This keeps the database secure from public direct access, while allowing the backend to manage guest sessions.
