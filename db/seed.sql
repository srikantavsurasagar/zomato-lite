-- The one restaurant we care about, added by hand.
INSERT INTO restaurants (name, cuisine, area)
VALUES ('Ludhiana Burrito', 'Indian', 'Sector 32');

-- Three reviews for restaurant 1, spread across the last eight days
-- so that "latest" actually means something.
INSERT INTO reviews (restaurant_id, rating, comment, created_at) VALUES
  (1, 5, 'Paneer burrito is unreal', NOW() - INTERVAL '8 days'),
  (1, 4, 'Good, but slow service',   NOW() - INTERVAL '6 days'),
  (1, 4, 'Solid. Would repeat.',     NOW() - INTERVAL '2 days');
