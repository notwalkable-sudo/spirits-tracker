-- Additional bottle templates - expanding the searchable database
-- Adding more variety across all spirit categories

INSERT INTO bottle_templates (name, distillery, alcohol_type, proof, bottle_size, suggested_price, description) VALUES

-- Additional Bourbon
('Old Forester 1920 Prohibition Style', 'Old Forester Distillery', 'Bourbon', 115.0, '750ml', 64.99, 'Barrel strength bourbon with rich chocolate, caramel and spice'),
('Russell''s Reserve 10 Year', 'Wild Turkey Distillery', 'Bourbon', 90.0, '750ml', 44.99, 'Premium bourbon with notes of vanilla, caramel and honey'),
('Larceny Barrel Proof', 'Heaven Hill Distillery', 'Bourbon', 124.0, '750ml', 59.99, 'Wheated bourbon at barrel strength with bold flavors'),
('1792 Small Batch', '1792 Distillery', 'Bourbon', 93.7, '750ml', 34.99, 'Kentucky bourbon with spice, caramel and toasted oak'),
('Old Grand-Dad 114', 'Jim Beam Distillery', 'Bourbon', 114.0, '750ml', 29.99, 'High-rye bourbon bottled at 114 proof'),
('Henry McKenna 10 Year Single Barrel', 'Heaven Hill Distillery', 'Bourbon', 100.0, '750ml', 39.99, 'Bottled-in-bond single barrel bourbon'),
('Wilderness Trail Single Barrel', 'Wilderness Trail Distillery', 'Bourbon', 100.0, '750ml', 54.99, 'Craft Kentucky bourbon with sweet grain character'),
('Old Elk Straight Bourbon', 'Old Elk Distillery', 'Bourbon', 88.0, '750ml', 64.99, 'Colorado bourbon with high-malt mashbill'),
('Michter''s US*1 Bourbon', 'Michter''s Distillery', 'Bourbon', 91.4, '750ml', 49.99, 'Premium small batch bourbon with rich complexity'),
('New Riff Single Barrel Bourbon', 'New Riff Distillery', 'Bourbon', 110.0, '750ml', 49.99, 'Bottled-in-bond Kentucky bourbon'),

-- Additional Rye
('Old Forester Rye', 'Old Forester Distillery', 'Rye', 100.0, '750ml', 27.99, 'Classic rye with fruity and spicy notes'),
('Pikesville Rye', 'Heaven Hill Distillery', 'Rye', 110.0, '750ml', 54.99, 'Maryland-style rye aged 6 years'),
('Knob Creek Rye', 'Jim Beam Distillery', 'Rye', 100.0, '750ml', 39.99, 'Pre-prohibition style rye with bold spice'),
('Woodford Reserve Rye', 'Woodford Reserve Distillery', 'Rye', 90.4, '750ml', 39.99, 'Spicy rye with hints of fruit and floral notes'),
('Jack Daniel''s Rye', 'Jack Daniel Distillery', 'Rye', 90.0, '750ml', 29.99, 'Tennessee rye with charcoal mellowing'),
('Stellum Rye', 'Barrell Craft Spirits', 'Rye', 114.98, '750ml', 54.99, 'Blend of Indiana ryes with bold character'),

-- Additional Scotch Whisky
('Ardbeg 10 Year', 'Ardbeg Distillery', 'Scotch', 92.0, '750ml', 59.99, 'Intensely peated Islay single malt with citrus notes'),
('Talisker 10 Year', 'Talisker Distillery', 'Scotch', 91.6, '750ml', 64.99, 'Maritime island single malt with smoke and pepper'),
('Balvenie DoubleWood 12 Year', 'The Balvenie Distillery', 'Scotch', 86.0, '750ml', 69.99, 'Smooth Speyside finished in sherry casks'),
('Oban 14 Year', 'Oban Distillery', 'Scotch', 86.0, '750ml', 79.99, 'West Highland single malt with maritime character'),
('Springbank 10 Year', 'Springbank Distillery', 'Scotch', 92.0, '750ml', 69.99, 'Campbeltown single malt with balanced peat and fruit'),
('Bunnahabhain 12 Year', 'Bunnahabhain Distillery', 'Scotch', 92.6, '750ml', 69.99, 'Unpeated Islay with rich sherry influence'),
('Craigellachie 13 Year', 'Craigellachie Distillery', 'Scotch', 92.0, '750ml', 54.99, 'Speyside with tropical fruit and meaty character'),
('Aberlour A''Bunadh', 'Aberlour Distillery', 'Scotch', 120.8, '750ml', 99.99, 'Cask strength sherry bomb from Speyside'),
('Glendronach 12 Year', 'Glendronach Distillery', 'Scotch', 86.0, '750ml', 64.99, 'Rich sherried Highland single malt'),
('Compass Box Peat Monster', 'Compass Box', 'Scotch', 92.0, '750ml', 59.99, 'Blended malt with intense peat smoke'),
('Johnnie Walker Green Label', 'Johnnie Walker', 'Scotch', 86.0, '750ml', 59.99, 'Blended malt with balanced character'),
('Monkey Shoulder', 'William Grant & Sons', 'Scotch', 86.0, '750ml', 39.99, 'Smooth blended malt from three Speyside distilleries'),

-- Additional Irish Whiskey
('Powers Three Swallow Release', 'Midleton Distillery', 'Irish Whiskey', 86.8, '750ml', 39.99, 'Single pot still Irish with spice and fruit'),
('Green Spot', 'Midleton Distillery', 'Irish Whiskey', 80.0, '750ml', 59.99, 'Single pot still aged in bourbon and sherry casks'),
('Writers Tears Copper Pot', 'Walsh Whiskey', 'Irish Whiskey', 80.0, '750ml', 44.99, 'Blend of single pot still and single malt'),
('Teeling Small Batch', 'Teeling Distillery', 'Irish Whiskey', 92.0, '750ml', 34.99, 'Rum cask finished Irish whiskey'),

-- Canadian Whisky
('Crown Royal', 'Crown Royal Distillery', 'Canadian Whisky', 80.0, '750ml', 29.99, 'Classic Canadian blend with smooth vanilla and oak'),
('Canadian Club 12 Year', 'Canadian Club', 'Canadian Whisky', 80.0, '750ml', 34.99, 'Aged Canadian whisky with caramel and spice'),
('Lot 40 Rye', 'Hiram Walker & Sons', 'Canadian Whisky', 86.0, '750ml', 49.99, '100% Canadian rye whisky with bold spice'),
('Wiser''s Legacy', 'Corby Spirit and Wine', 'Canadian Whisky', 90.0, '750ml', 39.99, 'Premium Canadian whisky with rich complexity'),

-- Additional Japanese Whisky
('Nikka From The Barrel', 'Nikka Whisky', 'Japanese Whisky', 102.8, '750ml', 74.99, 'Blended whisky with rich, complex flavors'),
('Iwai Tradition', 'Mars Shinshu Distillery', 'Japanese Whisky', 80.0, '750ml', 39.99, 'Smooth Japanese whisky with pear and quince notes'),
('Hakushu 12 Year', 'Suntory', 'Japanese Whisky', 86.0, '750ml', 149.99, 'Lightly peated single malt with herbal notes'),
('Togouchi Premium', 'Chugoku Jozo', 'Japanese Whisky', 80.0, '750ml', 59.99, 'Blended whisky aged in a tunnel'),

-- Additional Rum
('Plantation 5 Year Barbados', 'Plantation Rum', 'Rum', 80.0, '750ml', 29.99, 'Aged Barbados rum with vanilla and caramel'),
('Flor de Caña 7 Year', 'Flor de Caña', 'Rum', 80.0, '750ml', 24.99, 'Nicaraguan rum with smooth, rich character'),
('El Dorado 12 Year', 'Demerara Distillers', 'Rum', 80.0, '750ml', 39.99, 'Rich Guyanese rum aged 12 years'),
('Doorly''s XO', 'Foursquare Distillery', 'Rum', 80.0, '750ml', 34.99, 'Barbados rum finished in oloroso casks'),
('Plantation Original Dark', 'Plantation Rum', 'Rum', 80.0, '750ml', 24.99, 'Blend of Caribbean rums for mixing'),
('Bacardi Superior', 'Bacardi', 'Rum', 80.0, '750ml', 19.99, 'Classic white rum for cocktails'),
('Havana Club 7 Year', 'Havana Club', 'Rum', 80.0, '750ml', 34.99, 'Cuban-style rum with vanilla and tobacco notes'),
('Kraken Black Spiced Rum', 'Proximo Spirits', 'Rum', 94.0, '750ml', 24.99, 'Dark spiced rum with vanilla and cinnamon'),
('Captain Morgan Spiced Rum', 'Captain Morgan', 'Rum', 70.0, '750ml', 19.99, 'Popular spiced rum with vanilla notes'),

-- Additional Tequila
('Olmeca Altos Plata', 'Olmeca Altos', 'Tequila', 80.0, '750ml', 29.99, 'Highland tequila with citrus and herbal notes'),
('Fortaleza Blanco', 'Fortaleza', 'Tequila', 80.0, '750ml', 54.99, 'Stone-ground tequila with rich agave flavor'),
('El Tesoro Blanco', 'El Tesoro', 'Tequila', 80.0, '750ml', 44.99, 'Traditional tequila with pure agave character'),
('Herradura Reposado', 'Herradura', 'Tequila', 80.0, '750ml', 44.99, 'Aged 11 months with smooth vanilla notes'),
('1800 Reposado', '1800 Tequila', 'Tequila', 80.0, '750ml', 34.99, 'Smooth reposado with caramel and vanilla'),
('Clase Azul Reposado', 'Clase Azul', 'Tequila', 80.0, '750ml', 149.99, 'Ultra-premium tequila in handcrafted decanter'),
('Jose Cuervo Tradicional Reposado', 'Jose Cuervo', 'Tequila', 80.0, '750ml', 24.99, '100% agave tequila with oak aging'),

-- Additional Mezcal
('Montelobos Espadín', 'Montelobos', 'Mezcal', 86.0, '750ml', 39.99, 'Organic mezcal with balanced smoke and fruit'),
('Banhez Espadín', 'Banhez', 'Mezcal', 84.0, '750ml', 34.99, 'Artisanal mezcal with earthy smoke'),
('Bozal Espadín', 'Bozal Mezcal', 'Mezcal', 94.0, '750ml', 44.99, 'Wild yeast fermented mezcal'),

-- Additional Gin
('The Botanist Islay Dry Gin', 'Bruichladdich Distillery', 'Gin', 92.0, '750ml', 39.99, 'Islay gin with 22 hand-foraged botanicals'),
('Plymouth Gin', 'Plymouth Gin Distillery', 'Gin', 82.4, '750ml', 34.99, 'Classic English gin with earthy juniper'),
('Aviation Gin', 'House Spirits Distillery', 'Gin', 84.0, '750ml', 32.99, 'American gin with floral and spice notes'),
('Monkey 47 Schwarzwald Dry Gin', 'Black Forest Distillers', 'Gin', 94.0, '750ml', 49.99, 'German gin with 47 botanicals'),
('Roku Japanese Gin', 'Suntory', 'Gin', 86.0, '750ml', 34.99, 'Japanese gin with sakura and yuzu'),
('St. George Terroir Gin', 'St. George Spirits', 'Gin', 90.0, '750ml', 39.99, 'California gin with Douglas fir and bay laurel'),

-- Additional Vodka
('Belvedere', 'Belvedere', 'Vodka', 80.0, '750ml', 34.99, 'Polish rye vodka with creamy texture'),
('Chopin Potato Vodka', 'Chopin', 'Vodka', 80.0, '750ml', 34.99, 'Premium potato vodka from Poland'),
('Reyka Vodka', 'Reyka', 'Vodka', 80.0, '750ml', 29.99, 'Icelandic vodka filtered through lava rocks'),
('Stolichnaya', 'Stolichnaya', 'Vodka', 80.0, '750ml', 24.99, 'Classic Russian-style vodka'),

-- Brandy & Cognac
('Copper & Kings American Brandy', 'Copper & Kings', 'Brandy', 100.0, '750ml', 44.99, 'American brandy with bold fruit character'),
('Germain-Robin Brandy', 'Germain-Robin', 'Brandy', 80.0, '750ml', 54.99, 'California alambic brandy'),
('Courvoisier V.S', 'Courvoisier', 'Cognac', 80.0, '750ml', 39.99, 'Fine cognac with fruit and floral notes'),
('Martell V.S', 'Martell', 'Cognac', 80.0, '750ml', 39.99, 'Smooth cognac with vanilla and fruit'),
('Pierre Ferrand 1840', 'Pierre Ferrand', 'Cognac', 90.0, '750ml', 49.99, 'Original formula cognac for classic cocktails'),

-- Liqueurs & Aperitifs
('Grand Marnier Cordon Rouge', 'Grand Marnier', 'Liqueur', 80.0, '750ml', 44.99, 'Cognac-based orange liqueur'),
('Cointreau', 'Cointreau', 'Liqueur', 80.0, '750ml', 39.99, 'Triple sec orange liqueur'),
('St-Germain Elderflower Liqueur', 'St-Germain', 'Liqueur', 40.0, '750ml', 39.99, 'Elderflower liqueur with floral notes'),
('Aperol', 'Aperol', 'Liqueur', 22.0, '750ml', 24.99, 'Italian aperitif with orange and herbs'),
('Campari', 'Campari', 'Liqueur', 48.0, '750ml', 29.99, 'Bitter Italian aperitif'),
('Chartreuse Green', 'Chartreuse', 'Liqueur', 110.0, '750ml', 59.99, 'Herbal liqueur made by monks since 1737'),
('Drambuie', 'Drambuie', 'Liqueur', 80.0, '750ml', 39.99, 'Scotch-based liqueur with honey and herbs'),
('Kahlúa', 'Kahlúa', 'Liqueur', 40.0, '750ml', 24.99, 'Coffee liqueur from Mexico'),
('Baileys Irish Cream', 'Baileys', 'Liqueur', 34.0, '750ml', 29.99, 'Irish whiskey cream liqueur'),
('Disaronno Amaretto', 'Disaronno', 'Liqueur', 56.0, '750ml', 29.99, 'Italian almond liqueur');
