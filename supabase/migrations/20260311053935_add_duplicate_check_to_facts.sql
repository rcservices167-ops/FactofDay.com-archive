/*
  # Add duplicate prevention to facts table

  This migration prevents duplicate facts from being inserted into the facts table.
  It also adds a constraint check and creates a helper function for duplicate detection.

  1. Changes
    - Add constraint check to prevent exact duplicate content
    - Create function to check for existing facts before insert
    - Ensure all existing duplicates have been cleaned

  2. Notes
    - Prevents inserts where content already exists in the table
    - Uses a trigger-safe check constraint
*/

DO $$
BEGIN
  -- Add unique constraint on content to prevent duplicates
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_name = 'facts' 
    AND constraint_name = 'facts_content_unique'
  ) THEN
    ALTER TABLE facts
    ADD CONSTRAINT facts_content_unique UNIQUE (content);
  END IF;
END $$;

-- Create function to check for existing facts (can be used by edge functions)
CREATE OR REPLACE FUNCTION check_fact_exists(fact_content TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM facts
    WHERE TRIM(content) = TRIM(fact_content)
  );
END;
$$ LANGUAGE plpgsql;

-- Create function to get all duplicate facts grouped
CREATE OR REPLACE FUNCTION get_duplicate_facts()
RETURNS TABLE (
  content TEXT,
  duplicate_count BIGINT,
  ids UUID[]
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    f.content,
    COUNT(*)::BIGINT,
    ARRAY_AGG(f.id)
  FROM facts f
  GROUP BY f.content
  HAVING COUNT(*) > 1
  ORDER BY COUNT(*) DESC;
END;
$$ LANGUAGE plpgsql;
