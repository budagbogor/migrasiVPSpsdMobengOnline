-- Enable Authors to Delete their own Posts
CREATE POLICY "Authors can delete own posts" ON forum_posts
    FOR DELETE USING (
        auth.uid() = author_id
    );
