-- 0029 · Remove test reviews written from the founder's own account.
-- The only review on Bright came from Michael's account (display name "michaeldhands") — a test,
-- not an independent rider. An independent guide can't show its founder's own review.
-- Check first: this lists what will go.
select r.town_id, r.created_at
from reviews r join auth.users u on u.id = r.user_id
where lower(u.email) = 'michaeldhands@me.com';

delete from reviews
where user_id in (select id from auth.users where lower(email) = 'michaeldhands@me.com');

select count(*) as reviews_left from reviews;
