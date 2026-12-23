
-- Create push installations table
CREATE TABLE app_data.push_installations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  user_id UUID NOT NULL
    REFERENCES app_data.profiles (id)
    ON DELETE CASCADE,


  fid TEXT NOT NULL UNIQUE,

  user_agent TEXT,

  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for finding installations by user
CREATE INDEX idx_push_installations_user_id
ON app_data.push_installations(user_id);

-- Enable Row Level Security
ALTER TABLE app_data.push_installations
ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read their own installations
CREATE POLICY "Users can read their own installations"
ON app_data.push_installations
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Allow authenticated users to register their own installations
CREATE POLICY "Users can register their own installations"
ON app_data.push_installations
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Allow authenticated users to update their own installations
CREATE POLICY "Users can update their own installations"
ON app_data.push_installations
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Allow authenticated users to delete their own installations
CREATE POLICY "Users can delete their own installations"
ON app_data.push_installations
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Automatically update updated_at
CREATE OR REPLACE FUNCTION app_data.update_push_installations_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER push_installations_updated_at
BEFORE UPDATE ON app_data.push_installations
FOR EACH ROW
EXECUTE FUNCTION app_data.update_push_installations_updated_at();

-- get users that should be notified when current user is creating transactions
CREATE OR REPLACE FUNCTION app_data.get_budget_notification_recipients()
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
BEGIN
  RETURN QUERY
  SELECT
    p.id AS user_id,
    p.display_name
  FROM app_data.profiles p
  INNER JOIN app_data.profiles creator
    ON COALESCE(p.active_budget_id, p.id)
       = COALESCE(creator.active_budget_id, creator.id)
  WHERE creator.id = v_uid
    AND p.id <> v_uid;
END;
$$;


CREATE OR REPLACE FUNCTION api.get_budget_notification_installations()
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
  FROM app_data.get_budget_notification_recipients() AS recipient
  INNER JOIN app_data.push_installations AS installation
    ON installation.user_id = recipient.user_id;
$$;

CREATE OR REPLACE FUNCTION api.register_push_installation(
  p_fid TEXT,
  p_user_agent TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_installation_id UUID;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_fid IS NULL OR LENGTH(TRIM(p_fid)) = 0 THEN
    RAISE EXCEPTION 'FCM token is required';
  END IF;

  INSERT INTO app_data.push_installations AS installation (
    user_id,
    fid,
    user_agent,
    last_seen_at
  )
  VALUES (
    v_uid,
    p_fid,
    p_user_agent,
    NOW()
  )
  ON CONFLICT (fid)
  DO UPDATE SET
    user_id = EXCLUDED.user_id,
    user_agent = EXCLUDED.user_agent,
    last_seen_at = NOW()
  WHERE installation.user_id = v_uid
  RETURNING id INTO v_installation_id;

  IF v_installation_id IS NULL THEN
    RAISE EXCEPTION 'This FCM token is already registered to another user';
  END IF;

  RETURN v_installation_id;
END;
$$;