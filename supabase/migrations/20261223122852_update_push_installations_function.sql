
-- Update budget notification recipients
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
  v_uid UUID := app_data.require_uid();
  v_creator_id UUID := COALESCE(p_creator_id, v_uid);
BEGIN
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


-- Update budget notification installations
CREATE OR REPLACE FUNCTION api.get_budget_notification_installations(
  p_creator_id UUID DEFAULT NULL
)
RETURNS TABLE (
  user_id UUID,
  display_name TEXT,
  fid TEXT
)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    recipient.user_id,
    recipient.display_name,
    installation.fid
  FROM app_data.get_budget_notification_recipients(p_creator_id) AS recipient
  INNER JOIN app_data.push_installations AS installation
    ON installation.user_id = recipient.user_id;
$$;
