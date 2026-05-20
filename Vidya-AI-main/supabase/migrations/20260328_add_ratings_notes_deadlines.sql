/*
  # Add Ratings, Student Notes, and Deadlines Tables
*/

-- Create course_ratings table
CREATE TABLE IF NOT EXISTS course_ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid REFERENCES courses(id) ON DELETE CASCADE NOT NULL,
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(course_id, student_id)
);

ALTER TABLE course_ratings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can read all course ratings"
  ON course_ratings FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Students can insert own ratings"
  ON course_ratings FOR INSERT
  TO authenticated
  WITH CHECK (student_id = auth.uid());

CREATE POLICY "Students can update own ratings"
  ON course_ratings FOR UPDATE
  TO authenticated
  USING (student_id = auth.uid())
  WITH CHECK (student_id = auth.uid());

-- Create student_notes table
CREATE TABLE IF NOT EXISTS student_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid REFERENCES courses(id) ON DELETE CASCADE NOT NULL,
  lesson_id uuid REFERENCES lessons(id) ON DELETE CASCADE NOT NULL,
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE student_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can read own notes"
  ON student_notes FOR SELECT
  TO authenticated
  USING (student_id = auth.uid());

CREATE POLICY "Students can create own notes"
  ON student_notes FOR INSERT
  TO authenticated
  WITH CHECK (student_id = auth.uid());

CREATE POLICY "Students can update own notes"
  ON student_notes FOR UPDATE
  TO authenticated
  USING (student_id = auth.uid())
  WITH CHECK (student_id = auth.uid());

CREATE POLICY "Students can delete own notes"
  ON student_notes FOR DELETE
  TO authenticated
  USING (student_id = auth.uid());

-- Create course_deadlines table
CREATE TABLE IF NOT EXISTS course_deadlines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid REFERENCES courses(id) ON DELETE CASCADE NOT NULL,
  deadline_date timestamptz NOT NULL,
  description text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(course_id)
);

ALTER TABLE course_deadlines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read deadlines"
  ON course_deadlines FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Instructors can manage deadlines for own courses"
  ON course_deadlines FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = course_deadlines.course_id
      AND courses.instructor_id = auth.uid()
    )
  );
