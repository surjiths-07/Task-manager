-- Enable Row Level Security (RLS) on all user-owned TaskFlow tables
ALTER TABLE "user_profiles" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "projects" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "tasks" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "subtasks" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "activity_history" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "user_preferences" ENABLE ROW LEVEL SECURITY;

-- User Profiles: users can only read/insert/update their own profile
CREATE POLICY "Users can view own profile"
  ON "user_profiles" FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON "user_profiles" FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON "user_profiles" FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Projects: strict user_id ownership
CREATE POLICY "Users can CRUD own projects"
  ON "projects" FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Tasks: strict user_id ownership
CREATE POLICY "Users can CRUD own tasks"
  ON "tasks" FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Subtasks: strict user_id ownership
CREATE POLICY "Users can CRUD own subtasks"
  ON "subtasks" FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Activity History: users can read and insert their own activity
CREATE POLICY "Users can read own activity"
  ON "activity_history" FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own activity"
  ON "activity_history" FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- User Preferences: strict user_id ownership
CREATE POLICY "Users can CRUD own preferences"
  ON "user_preferences" FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Enable Supabase Realtime replication on tasks & subtasks (idempotent)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE "tasks";
    ALTER PUBLICATION supabase_realtime ADD TABLE "subtasks";
  END IF;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
