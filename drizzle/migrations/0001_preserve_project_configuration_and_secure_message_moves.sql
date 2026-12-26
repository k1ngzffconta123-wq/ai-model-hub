ALTER TABLE public.projects ADD COLUMN configuration jsonb NOT NULL DEFAULT '{}'::jsonb;

DROP POLICY "Users update own messages" ON public.messages;
CREATE POLICY "Users update own messages" ON public.messages FOR UPDATE TO authenticated
USING (user_id = (select auth.uid()) AND EXISTS (SELECT 1 FROM public.conversations c WHERE c.id = conversation_id AND c.user_id = (select auth.uid())))
WITH CHECK (user_id = (select auth.uid()) AND EXISTS (SELECT 1 FROM public.conversations c WHERE c.id = conversation_id AND c.user_id = (select auth.uid())));