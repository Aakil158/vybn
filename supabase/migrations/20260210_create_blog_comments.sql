-- Create Blog Comments Table
create table if not exists blog_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references posts(id) on delete cascade not null,
  user_id uuid references users(id) on delete cascade not null,
  content text not null,
  is_approved boolean default true, -- Auto-approve for now, can be changed later
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- Add indexes
create index if not exists idx_blog_comments_post_id on blog_comments(post_id);
create index if not exists idx_blog_comments_user_id on blog_comments(user_id);

-- Enable RLS
alter table blog_comments enable row level security;

-- Policies

-- Public can view approved comments
drop policy if exists "Public can view approved comments" on blog_comments;
create policy "Public can view approved comments" on blog_comments
  for select using (is_approved = true);

-- Authenticated users can create comments
drop policy if exists "Authenticated users can create comments" on blog_comments;
create policy "Authenticated users can create comments" on blog_comments
  for insert with check (auth.role() = 'authenticated');

-- Users can delete their own comments
drop policy if exists "Users can delete their own comments" on blog_comments;
create policy "Users can delete their own comments" on blog_comments
  for delete using (auth.uid() = user_id);

-- Authors (Admin/Blogger) can manage all comments
-- Assuming 'is_admin_or_seller' function exists or checks role directly. 
-- For simplicity using role check here matching proxy.ts logic
drop policy if exists "Admins and Bloggers can manage all comments" on blog_comments;
create policy "Admins and Bloggers can manage all comments" on blog_comments
  for all using (
    exists (
      select 1 from users 
      where users.id = auth.uid() 
      and users.role in ('admin', 'blogger', 'seller')
    )
  );

-- Trigger for updated_at
drop trigger if exists trigger_update_blog_comments_updated_at on blog_comments;
create trigger trigger_update_blog_comments_updated_at
  before update on blog_comments
  for each row
  execute function public.update_updated_at_column();
