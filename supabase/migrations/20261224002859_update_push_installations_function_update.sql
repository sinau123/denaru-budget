CREATE OR REPLACE FUNCTION app_data.get_budget_notification_recipients(
  p_creator_id UUID DEFAULT NULL
)
RETURNS TABLE (
  user_id UUID,
  display_name TEXT
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_creator_id UUID;
BEGIN
  IF p_creator_id IS NULL THEN
    v_creator_id := app_data.require_uid();
  ELSE
    v_creator_id := p_creator_id;
  END IF;

  RETURN QUERY
  SELECT
    p.id AS user_id,
    p.display_name
  FROM app_data.profiles p
  INNER JOIN app_data.profiles creator
    ON COALESCE(p.active_budget_id, p.id)
       = COALESCE(creator.active_budget_id, creator.id)
  WHERE creator.id = v_creator_id
    AND p.id <> v_creator_id;
END;
$$;