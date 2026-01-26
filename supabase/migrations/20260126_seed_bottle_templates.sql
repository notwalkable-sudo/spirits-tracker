-- Seed bottle_templates table with popular spirits
-- This provides a curated database of common bottles for users to search and select

INSERT INTO bottle_templates (name, distillery, alcohol_type, proof, bottle_size, suggested_price, description) VALUES
-- Bourbon
('Buffalo Trace', 'Buffalo Trace Distillery', 'Bourbon', 90.0, '750ml', 29.99, 'Classic Kentucky straight bourbon with notes of vanilla, toffee, and dark fruit'),
('Maker''s Mark', 'Maker''s Mark Distillery', 'Bourbon', 90.0, '750ml', 32.99, 'Smooth wheated bourbon with soft red winter wheat, caramel and vanilla notes'),
('Woodford Reserve', 'Woodford Reserve Distillery', 'Bourbon', 90.4, '750ml', 39.99, 'Premium small batch bourbon with rich, balanced flavors of dried fruit, vanilla and tobacco spice'),
('Eagle Rare 10 Year', 'Buffalo Trace Distillery', 'Bourbon', 90.0, '750ml', 39.99, 'Aged for 10 years with complex aromas of toffee, hints of orange peel, herbs, honey, leather and oak'),
('Elijah Craig Small Batch', 'Heaven Hill Distillery', 'Bourbon', 94.0, '750ml', 34.99, '12 year old bourbon with notes of vanilla bean, sweet fruit and fresh mint'),
('Four Roses Small Batch', 'Four Roses Distillery', 'Bourbon', 90.0, '750ml', 34.99, 'Mellow and balanced with subtle spice, smooth finish'),
('Knob Creek', 'Jim Beam Distillery', 'Bourbon', 100.0, '750ml', 39.99, 'Full-bodied bourbon aged 9 years with rich, sweet and woody notes'),
('Wild Turkey 101', 'Wild Turkey Distillery', 'Bourbon', 101.0, '750ml', 27.99, 'High-rye bourbon with bold, spicy character'),
('Basil Hayden''s', 'Jim Beam Distillery', 'Bourbon', 80.0, '750ml', 44.99, 'Light and approachable high-rye bourbon'),
('Blanton''s Single Barrel', 'Buffalo Trace Distillery', 'Bourbon', 93.0, '750ml', 79.99, 'Premium single barrel bourbon with rich, complex flavor profile'),

-- Rye Whiskey
('Rittenhouse Rye', 'Heaven Hill Distillery', 'Rye', 100.0, '750ml', 29.99, 'Bottled-in-bond rye whiskey with bold spice and fruit notes'),
('Bulleit Rye', 'Bulleit Distillery', 'Rye', 90.0, '750ml', 32.99, '95% rye whiskey with smooth, spicy finish'),
('High West Double Rye!', 'High West Distillery', 'Rye', 92.0, '750ml', 39.99, 'Blend of straight rye whiskeys with mint, clove and cinnamon notes'),
('Sazerac Rye', 'Buffalo Trace Distillery', 'Rye', 90.0, '750ml', 34.99, 'Classic rye with citrus, vanilla and spice'),
('WhistlePig 10 Year', 'WhistlePig Farm', 'Rye', 100.0, '750ml', 89.99, 'Vermont-finished straight rye with bold rye spice'),

-- Scotch Whisky
('Glenlivet 12 Year', 'The Glenlivet Distillery', 'Scotch', 80.0, '750ml', 44.99, 'Classic Speyside single malt with fruity, creamy notes'),
('Glenfiddich 12 Year', 'Glenfiddich Distillery', 'Scotch', 80.0, '750ml', 44.99, 'Light, crisp single malt with pear and subtle oak'),
('Macallan 12 Year Double Cask', 'The Macallan Distillery', 'Scotch', 86.0, '750ml', 74.99, 'Rich and complex Highland single malt'),
('Laphroaig 10 Year', 'Laphroaig Distillery', 'Scotch', 86.0, '750ml', 54.99, 'Intense Islay single malt with peat smoke and seaweed'),
('Highland Park 12 Year', 'Highland Park Distillery', 'Scotch', 86.0, '750ml', 59.99, 'Balanced island single malt with heather honey and smoke'),
('Johnnie Walker Black Label', 'Johnnie Walker', 'Scotch', 80.0, '750ml', 39.99, 'Premium blended Scotch with rich, smooth character'),
('Lagavulin 16 Year', 'Lagavulin Distillery', 'Scotch', 86.0, '750ml', 99.99, 'Iconic Islay single malt with intense peat smoke and maritime notes'),

-- Irish Whiskey
('Jameson', 'Jameson Distillery', 'Irish Whiskey', 80.0, '750ml', 29.99, 'Triple-distilled Irish whiskey with smooth, balanced taste'),
('Redbreast 12 Year', 'Midleton Distillery', 'Irish Whiskey', 80.0, '750ml', 74.99, 'Premium single pot still Irish whiskey with rich, spicy character'),
('Bushmills Black Bush', 'Bushmills Distillery', 'Irish Whiskey', 80.0, '750ml', 34.99, 'Smooth blend with sherry cask influence'),
('Tullamore D.E.W.', 'Tullamore Distillery', 'Irish Whiskey', 80.0, '750ml', 27.99, 'Triple-distilled blend with citrus and malt notes'),

-- Japanese Whisky
('Nikka Coffey Grain', 'Nikka Whisky', 'Japanese Whisky', 90.0, '750ml', 79.99, 'Smooth grain whisky with tropical fruit and vanilla'),
('Suntory Toki', 'Suntory', 'Japanese Whisky', 86.0, '750ml', 44.99, 'Blended whisky with basil, green apple and honey'),
('Hibiki Harmony', 'Suntory', 'Japanese Whisky', 86.0, '750ml', 99.99, 'Premium blended whisky with rose, lychee and rosemary notes'),

-- Rum
('Appleton Estate 12 Year', 'Appleton Estate', 'Rum', 86.0, '750ml', 39.99, 'Jamaican rum with rich, complex flavors'),
('Mount Gay XO', 'Mount Gay Distillery', 'Rum', 86.0, '750ml', 54.99, 'Premium Barbados rum with dried fruit and vanilla'),
('Ron Zacapa 23', 'Ron Zacapa', 'Rum', 80.0, '750ml', 54.99, 'Guatemalan rum with caramel, spice and dried fruit'),
('Diplomatico Reserva Exclusiva', 'Destilerias Unidas', 'Rum', 80.0, '750ml', 44.99, 'Venezuelan rum with toffee, dried fruit and vanilla'),

-- Tequila
('Espolon Blanco', 'Espolon', 'Tequila', 80.0, '750ml', 27.99, 'Clean, crisp blanco tequila with agave and citrus'),
('Casamigos Blanco', 'Casamigos', 'Tequila', 80.0, '750ml', 49.99, 'Smooth blanco tequila with citrus and vanilla notes'),
('Don Julio 1942', 'Don Julio', 'Tequila', 80.0, '750ml', 169.99, 'Premium añejo tequila with rich, complex flavors'),
('Patron Silver', 'Patron', 'Tequila', 80.0, '750ml', 49.99, 'Crisp, clean tequila with light pepper and citrus'),

-- Mezcal
('Del Maguey Vida', 'Del Maguey', 'Mezcal', 84.0, '750ml', 39.99, 'Organic mezcal with smoke, fruit and spice'),
('Ilegal Joven', 'Ilegal Mezcal', 'Mezcal', 80.0, '750ml', 44.99, 'Smooth mezcal with balanced smoke and agave'),

-- Gin
('Tanqueray', 'Tanqueray', 'Gin', 94.6, '750ml', 24.99, 'Classic London Dry gin with juniper and citrus'),
('Hendrick''s', 'Hendrick''s', 'Gin', 88.0, '750ml', 37.99, 'Scottish gin with cucumber and rose essence'),
('Bombay Sapphire', 'Bombay Sapphire', 'Gin', 94.0, '750ml', 27.99, 'Premium London Dry gin with 10 botanicals'),

-- Vodka
('Tito''s Handmade Vodka', 'Tito''s', 'Vodka', 80.0, '750ml', 24.99, 'Clean, smooth corn-based vodka'),
('Ketel One', 'Ketel One', 'Vodka', 80.0, '750ml', 29.99, 'Dutch vodka with crisp, clean taste'),
('Grey Goose', 'Grey Goose', 'Vodka', 80.0, '750ml', 39.99, 'Premium French vodka with smooth finish'),

-- Cognac
('Hennessy V.S', 'Hennessy', 'Cognac', 80.0, '750ml', 49.99, 'Classic cognac with fruit and oak notes'),
('Remy Martin V.S.O.P', 'Remy Martin', 'Cognac', 80.0, '750ml', 59.99, 'Smooth cognac with vanilla, oak and dried fruit');
