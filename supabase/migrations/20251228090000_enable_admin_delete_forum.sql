-- Enable Admins to Delete Forum Threads

-- Add a policy that allows users with 'admin' role to delete any thread
DROP POLICY IF EXISTS "Admins can delete threads" ON forum_threads;
CREATE POLICY "Admins can delete threads" ON forum_threads
    FOR DELETE USING (
        exists (
            select 1 from user_roles
            where user_roles.user_id = auth.uid()
            and user_roles.role = 'admin'
        )
    );

-- Also allow admins to delete posts (replies) if needed - optional but good for moderation
DROP POLICY IF EXISTS "Admins can delete posts" ON forum_posts;
CREATE POLICY "Admins can delete posts" ON forum_posts
    FOR DELETE USING (
        exists (
            select 1 from user_roles
            where user_roles.user_id = auth.uid()
            and user_roles.role = 'admin'
        )
    );
