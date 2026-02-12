-- Allow users to update their own comments
drop policy if exists "Users can update their own comments" on blog_comments;
create policy "Users can update their own comments" on blog_comments
  for update using (auth.uid() = user_id);
