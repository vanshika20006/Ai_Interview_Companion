-- Restore EXECUTE permission on public.is_group_member for authenticated users
-- so RLS policies on study_groups and study_group_members can evaluate membership.
-- Restrict internal check so an authenticated caller can only verify their own auth.uid().
CREATE OR REPLACE FUNCTION public.is_group_member(_group_id UUID, _user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE
    WHEN _user_id = auth.uid() THEN
      EXISTS (
        SELECT 1
        FROM public.study_group_members
        WHERE group_id = _group_id AND user_id = _user_id
      )
    ELSE FALSE
  END
$$;

REVOKE ALL ON FUNCTION public.is_group_member(UUID, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_group_member(UUID, UUID) TO authenticated;

-- Ensure group owners can always read their newly created group alongside members
DROP POLICY IF EXISTS "Members can view their groups" ON public.study_groups;
CREATE POLICY "Members can view their groups" ON public.study_groups
  FOR SELECT TO authenticated
  USING (owner_id = auth.uid() OR public.is_group_member(id, auth.uid()));
