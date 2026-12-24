ALTER TABLE app_data.telegram_drafts
ADD CONSTRAINT telegram_drafts_account_id_fkey
FOREIGN KEY (account_id)
REFERENCES app_data.accounts (id);

-- Get budget notification recipients by account ID
CREATE OR REPLACE FUNCTION app_data.get_budget_notification_recipients_from_account(
  p_account_id UUID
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
  SELECT a.user_id
  INTO v_creator_id
  FROM app_data.accounts a
  WHERE a.id = p_account_id;

  IF v_creator_id IS NULL THEN
    RAISE EXCEPTION 'Account not found: %', p_account_id
      USING ERRCODE = 'P0002';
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


-- Get budget notification installations by account ID
CREATE OR REPLACE FUNCTION api.get_budget_notification_installations_from_accounts(
  p_account_id UUID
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
  FROM app_data.get_budget_notification_recipients_from_account(p_account_id) AS recipient
  INNER JOIN app_data.push_installations AS installation
    ON installation.user_id = recipient.user_id;
$$;