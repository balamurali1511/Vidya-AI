/*
  # Add Study Buddy Tables
  
  1. New Tables
    - `study_buddy_preferences` - User AI preferences (mode, learning style, streak)
    - `weak_topics` - Track topics user struggles with
*/

-- Create study_buddy_preferences table
CREATE TABLE IF NOT EXISTS study_buddy_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  mode text DEFAULT 'serious' CHECK (mode IN ('serious', 'savage')),
  learning_style text DEFAULT 'theory' CHECK (learning_style IN ('visual', 'coding', 'theory')),
  streak integer DEFAULT 0,
  badges text[] DEFAULT ARRAY[]::text[],
  total_interactions integer DEFAULT 0,
  success_rate integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE study_buddy_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own preferences"
  ON study_buddy_preferences FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own preferences"
  ON study_buddy_preferences FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can insert own preferences"
  ON study_buddy_preferences FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Create weak_topics table
CREATE TABLE IF NOT EXISTS weak_topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  lesson_id uuid REFERENCES lessons(id) ON DELETE SET NULL,
  topic text NOT NULL,
  occurrences integer DEFAULT 1,
  last_occurrence timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE weak_topics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own weak topics"
  ON weak_topics FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create weak topics"
  ON weak_topics FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update weak topics"
  ON weak_topics FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Create conversation_history table for AI conversations
CREATE TABLE IF NOT EXISTS conversation_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  course_id uuid REFERENCES courses(id) ON DELETE SET NULL,
  context_type text DEFAULT 'general', -- 'lesson', 'quiz', 'assignment', 'general'
  messages jsonb NOT NULL, -- Array of {role, content, timestamp}
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE conversation_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own conversation history"
  ON conversation_history FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create conversations"
  ON conversation_history FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own conversations"
  ON conversation_history FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
