-- Create bottle_templates table for searchable reference database of common spirits
CREATE TABLE IF NOT EXISTS bottle_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  distillery TEXT NOT NULL,
  alcohol_type TEXT,          -- Bourbon, Scotch, Rye, etc.
  proof DECIMAL(5,2),          -- ABV * 2 (e.g., 90.0)
  bottle_size TEXT,            -- 750ml, 1L, etc.
  suggested_price DECIMAL(10,2), -- Reference price
  image_url TEXT,              -- Product image URL
  description TEXT,            -- Tasting notes, background
  created_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT template_name_not_empty CHECK (char_length(trim(name)) > 0),
  CONSTRAINT template_distillery_not_empty CHECK (char_length(trim(distillery)) > 0)
);

-- Add generated column for full-text search
ALTER TABLE bottle_templates
ADD COLUMN search_vector TSVECTOR
GENERATED ALWAYS AS (
  to_tsvector('english', coalesce(name, '') || ' ' || coalesce(distillery, '') || ' ' || coalesce(alcohol_type, ''))
) STORED;

-- Indexes for performance
CREATE INDEX idx_bottle_templates_search ON bottle_templates USING GIN(search_vector);
CREATE INDEX idx_bottle_templates_name ON bottle_templates(name);
CREATE INDEX idx_bottle_templates_type ON bottle_templates(alcohol_type);
CREATE INDEX idx_bottle_templates_distillery ON bottle_templates(distillery);

-- Enable Row Level Security
ALTER TABLE bottle_templates ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Templates are viewable by everyone (read-only)
CREATE POLICY "Templates are viewable by everyone"
  ON bottle_templates FOR SELECT
  USING (true);
