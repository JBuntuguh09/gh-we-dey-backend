-- Default roles and the first admin account.
-- Start the app once first so the tables exist, then set the three values below and run this file.
-- Don't commit your real password.
-- Re-runnable: existing roles are skipped, and an existing account is never changed.
BEGIN;

SELECT set_config('seed.admin_username', 'admin', true),
       set_config('seed.admin_email', 'admin@example.com', true),
       set_config('seed.admin_password', 'CHANGE_ME', true);

-- Used to bcrypt the password the same way the app does
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------- Roles ----------
-- "Admin" must keep this exact spelling: the API checks for it.
INSERT INTO role ("Name", "Description", "Status", "CreatedBy")
SELECT v.name, v.description, 'Active', 'seed'
FROM (VALUES
  ('Admin', 'Manages users and roles, and approves dictionary words'),
  ('User', 'Posts dictionary words, which wait for approval')
) AS v(name, description)
WHERE NOT EXISTS (SELECT 1 FROM role r WHERE r."Name" = v.name);

-- ---------- First admin ----------
DO $$
DECLARE
  v_username text := current_setting('seed.admin_username');
  v_email    text := current_setting('seed.admin_email');
  v_password text := current_setting('seed.admin_password');
  v_person   int;
BEGIN
  IF EXISTS (SELECT 1 FROM "user" WHERE "Username" = v_username OR "Email" = v_email) THEN
    RAISE NOTICE 'User % or % already exists: left unchanged', v_username, v_email;
    RETURN;
  END IF;

  IF v_password = 'CHANGE_ME' OR length(v_password) < 8 THEN
    RAISE EXCEPTION 'Set seed.admin_password to at least 8 characters first';
  END IF;

  INSERT INTO person ("Name", "Email", "Status", "CreatedBy")
  VALUES ('System Administrator', v_email, 'Active', 'seed')
  ON CONFLICT ("Email") DO NOTHING;
  SELECT "Person_Id" INTO v_person FROM person WHERE "Email" = v_email;

  INSERT INTO "user" ("Username", "Email", "Password", "Level", "Status", "Person_Id", "Role_Id", "CreatedBy")
  VALUES (
    v_username,
    v_email,
    crypt(v_password, gen_salt('bf', 10)),
    'Admin',
    'Active',
    v_person,
    (SELECT "Role_Id" FROM role WHERE "Name" = 'Admin' ORDER BY "Role_Id" LIMIT 1),
    'seed'
  );
END $$;

COMMIT;
