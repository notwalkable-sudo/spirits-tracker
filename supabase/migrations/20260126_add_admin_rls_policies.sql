-- Add RLS policies to allow authenticated users to manage bottle templates
-- This enables the admin interface to work

-- Policy: Authenticated users can insert bottle templates
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'bottle_templates' AND policyname = 'Authenticated users can insert templates'
  ) THEN
    CREATE POLICY "Authenticated users can insert templates"
      ON bottle_templates FOR INSERT
      TO authenticated
      WITH CHECK (true);
  END IF;
END $$;

-- Policy: Authenticated users can update bottle templates
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'bottle_templates' AND policyname = 'Authenticated users can update templates'
  ) THEN
    CREATE POLICY "Authenticated users can update templates"
      ON bottle_templates FOR UPDATE
      TO authenticated
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;

-- Policy: Authenticated users can delete bottle templates
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'bottle_templates' AND policyname = 'Authenticated users can delete templates'
  ) THEN
    CREATE POLICY "Authenticated users can delete templates"
      ON bottle_templates FOR DELETE
      TO authenticated
      USING (true);
  END IF;
END $$;
