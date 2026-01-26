-- Add custom bottles to the template database
-- Run this file in Supabase SQL Editor when you want to add new bottles

INSERT INTO bottle_templates (name, distillery, alcohol_type, proof, bottle_size, suggested_price, description) VALUES
-- Add your custom bottles here, following this format:
-- ('Bottle Name', 'Distillery', 'Type', proof, 'size', price, 'description'),

-- Example:
('Pappy Van Winkle 15 Year', 'Old Rip Van Winkle Distillery', 'Bourbon', 107.0, '750ml', 799.99, 'Ultra-rare wheated bourbon with complex oak and caramel notes');

-- Add more bottles below (don't forget the comma after each line except the last):
-- ('Another Bottle', 'Another Distillery', 'Bourbon', 90.0, '750ml', 49.99, 'Description here');
