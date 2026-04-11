-- ============================================
-- SEED DATA FOR EVENTHUB DATABASE
-- ============================================

-- Enable UUID generation (run this first)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- First, ensure we have some users to assign as organizers
-- Insert dummy users if none exist
INSERT INTO users (id, email, password, name, avatar, bio, created_at, updated_at)
SELECT 
    gen_random_uuid(),
    'organizer1@eventhub.com',
    '$2a$10$N9qo8uLOickgx2ZqZoq.Mu.bF3MZqZqZoq.Mu.bF3MZqZqZoq.Mu',
    'Tech Events Inc',
    'https://randomuser.me/api/portraits/men/1.jpg',
    'Professional event organizer specializing in tech conferences',
    NOW() - INTERVAL '30 days',
    NOW()
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'organizer1@eventhub.com');

INSERT INTO users (id, email, password, name, avatar, bio, created_at, updated_at)
SELECT 
    gen_random_uuid(),
    'organizer2@eventhub.com',
    '$2a$10$N9qo8uLOickgx2ZqZoq.Mu.bF3MZqZqZoq.Mu.bF3MZqZqZoq.Mu',
    'Creative Events Co',
    'https://randomuser.me/api/portraits/women/1.jpg',
    'Creating memorable experiences through art and culture',
    NOW() - INTERVAL '45 days',
    NOW()
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'organizer2@eventhub.com');

INSERT INTO users (id, email, password, name, avatar, bio, created_at, updated_at)
SELECT 
    gen_random_uuid(),
    'organizer3@eventhub.com',
    '$2a$10$N9qo8uLOickgx2ZqZoq.Mu.bF3MZqZqZoq.Mu.bF3MZqZqZoq.Mu',
    'Sports Management Group',
    'https://randomuser.me/api/portraits/men/2.jpg',
    'Bringing the best sports events to your city',
    NOW() - INTERVAL '60 days',
    NOW()
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'organizer3@eventhub.com');

INSERT INTO users (id, email, password, name, avatar, bio, created_at, updated_at)
SELECT 
    gen_random_uuid(),
    'organizer4@eventhub.com',
    '$2a$10$N9qo8uLOickgx2ZqZoq.Mu.bF3MZqZqZoq.Mu.bF3MZqZqZoq.Mu',
    'Food Festival Org',
    'https://randomuser.me/api/portraits/women/2.jpg',
    'Celebrating culinary excellence',
    NOW() - INTERVAL '20 days',
    NOW()
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'organizer4@eventhub.com');

INSERT INTO users (id, email, password, name, avatar, bio, created_at, updated_at)
SELECT 
    gen_random_uuid(),
    'organizer5@eventhub.com',
    '$2a$10$N9qo8uLOickgx2ZqZoq.Mu.bF3MZqZqZoq.Mu.bF3MZqZqZoq.Mu',
    'Music Events International',
    'https://randomuser.me/api/portraits/men/3.jpg',
    'World-class music experiences',
    NOW() - INTERVAL '90 days',
    NOW()
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'organizer5@eventhub.com');

-- ============================================
-- EVENTS DATA
-- ============================================

-- Tech Conferences
INSERT INTO events (id, title, description, category_slug, image_url, location, start_time, end_time, capacity, price, organizer_id, status, created_at, updated_at) VALUES
(
    gen_random_uuid(),
    'Tech Summit 2024',
    'Join us for the biggest tech conference of the year featuring speakers from Google, Microsoft, and Amazon. Topics include AI, Cloud Computing, and Web Development.',
    'conference',
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87',
    'San Francisco, CA',
    NOW() + INTERVAL '7 days',
    NOW() + INTERVAL '8 days',
    500,
    299.00,
    (SELECT id FROM users WHERE email = 'organizer1@eventhub.com'),
    'published',
    NOW(),
    NOW()
),
(
    gen_random_uuid(),
    'AI & Machine Learning Workshop',
    'Hands-on workshop covering the latest developments in artificial intelligence and machine learning. Perfect for developers and data scientists.',
    'workshop',
    'https://images.unsplash.com/photo-1485827404703-89b55fcc595e',
    'Seattle, WA',
    NOW() + INTERVAL '14 days',
    NOW() + INTERVAL '14 days' + INTERVAL '8 hours',
    100,
    149.00,
    (SELECT id FROM users WHERE email = 'organizer1@eventhub.com'),
    'published',
    NOW(),
    NOW()
),
(
    gen_random_uuid(),
    'Blockchain Expo',
    'Explore the future of blockchain technology with industry leaders. Learn about DeFi, NFTs, and Web3.',
    'conference',
    'https://images.unsplash.com/photo-1639762681485-074b7f1b5d65',
    'Miami, FL',
    NOW() + INTERVAL '21 days',
    NOW() + INTERVAL '22 days',
    300,
    199.00,
    (SELECT id FROM users WHERE email = 'organizer1@eventhub.com'),
    'published',
    NOW(),
    NOW()
),

-- Creative & Art Events
(
    gen_random_uuid(),
    'Digital Art Exhibition',
    'Experience cutting-edge digital art from emerging artists around the world. Interactive installations and VR experiences.',
    'art',
    'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b',
    'New York, NY',
    NOW() + INTERVAL '5 days',
    NOW() + INTERVAL '7 days',
    200,
    25.00,
    (SELECT id FROM users WHERE email = 'organizer2@eventhub.com'),
    'published',
    NOW(),
    NOW()
),
(
    gen_random_uuid(),
    'Photography Masterclass',
    'Learn professional photography techniques from award-winning photographers. Bring your camera!',
    'workshop',
    'https://images.unsplash.com/photo-1452780212940-6f5c0d14d848',
    'Los Angeles, CA',
    NOW() + INTERVAL '10 days',
    NOW() + INTERVAL '10 days' + INTERVAL '6 hours',
    50,
    89.00,
    (SELECT id FROM users WHERE email = 'organizer2@eventhub.com'),
    'published',
    NOW(),
    NOW()
),
(
    gen_random_uuid(),
    'Street Art Festival',
    'Celebrate urban art with live mural painting, graffiti workshops, and art installations throughout the city.',
    'art',
    'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5',
    'Austin, TX',
    NOW() + INTERVAL '28 days',
    NOW() + INTERVAL '30 days',
    1000,
    15.00,
    (SELECT id FROM users WHERE email = 'organizer2@eventhub.com'),
    'published',
    NOW(),
    NOW()
),

-- Sports Events
(
    gen_random_uuid(),
    'City Marathon 2024',
    'Annual city marathon with full and half marathon options. Open to runners of all levels.',
    'sports',
    'https://images.unsplash.com/photo-1552674605-db6ff4c3b1a1',
    'Chicago, IL',
    NOW() + INTERVAL '35 days',
    NOW() + INTERVAL '35 days' + INTERVAL '8 hours',
    5000,
    85.00,
    (SELECT id FROM users WHERE email = 'organizer3@eventhub.com'),
    'published',
    NOW(),
    NOW()
),
(
    gen_random_uuid(),
    'Basketball Tournament',
    '3-on-3 basketball tournament with cash prizes. Multiple skill divisions available.',
    'sports',
    'https://images.unsplash.com/photo-1546519638-68e109498ffc',
    'Boston, MA',
    NOW() + INTERVAL '12 days',
    NOW() + INTERVAL '14 days',
    32,
    50.00,
    (SELECT id FROM users WHERE email = 'organizer3@eventhub.com'),
    'published',
    NOW(),
    NOW()
),
(
    gen_random_uuid(),
    'Yoga & Wellness Retreat',
    'Weekend retreat focusing on mindfulness, yoga, and overall wellness. Includes meals and accommodation.',
    'health',
    'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b',
    'Sedona, AZ',
    NOW() + INTERVAL '42 days',
    NOW() + INTERVAL '44 days',
    50,
    399.00,
    (SELECT id FROM users WHERE email = 'organizer3@eventhub.com'),
    'published',
    NOW(),
    NOW()
),

-- Food Events
(
    gen_random_uuid(),
    'International Food Festival',
    'Taste dishes from over 30 countries. Live cooking demonstrations and cultural performances.',
    'food',
    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1',
    'Houston, TX',
    NOW() + INTERVAL '18 days',
    NOW() + INTERVAL '20 days',
    2000,
    25.00,
    (SELECT id FROM users WHERE email = 'organizer4@eventhub.com'),
    'published',
    NOW(),
    NOW()
),
(
    gen_random_uuid(),
    'Wine Tasting Evening',
    'Exclusive wine tasting event featuring wines from top vineyards. Cheese pairing included.',
    'food',
    'https://images.unsplash.com/photo-1516594798947-e65505c4c4e3',
    'Napa Valley, CA',
    NOW() + INTERVAL '8 days',
    NOW() + INTERVAL '8 days' + INTERVAL '4 hours',
    100,
    75.00,
    (SELECT id FROM users WHERE email = 'organizer4@eventhub.com'),
    'published',
    NOW(),
    NOW()
),
(
    gen_random_uuid(),
    'Sushi Making Class',
    'Learn to make authentic sushi from master chefs. All ingredients and tools provided.',
    'workshop',
    'https://images.unsplash.com/photo-1579871494447-9811cf80d66c',
    'Portland, OR',
    NOW() + INTERVAL '15 days',
    NOW() + INTERVAL '15 days' + INTERVAL '3 hours',
    20,
    95.00,
    (SELECT id FROM users WHERE email = 'organizer4@eventhub.com'),
    'published',
    NOW(),
    NOW()
),

-- Music Events
(
    gen_random_uuid(),
    'Summer Music Festival',
    'Three days of live music featuring top artists across multiple genres. Camping available.',
    'concert',
    'https://images.unsplash.com/photo-1459749411175-04bf5292ceea',
    'Denver, CO',
    NOW() + INTERVAL '60 days',
    NOW() + INTERVAL '63 days',
    10000,
    199.00,
    (SELECT id FROM users WHERE email = 'organizer5@eventhub.com'),
    'published',
    NOW(),
    NOW()
),
(
    gen_random_uuid(),
    'Jazz Night',
    'Intimate jazz performance featuring local and international jazz artists. Full bar available.',
    'concert',
    'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f',
    'New Orleans, LA',
    NOW() + INTERVAL '6 days',
    NOW() + INTERVAL '6 days' + INTERVAL '4 hours',
    150,
    45.00,
    (SELECT id FROM users WHERE email = 'organizer5@eventhub.com'),
    'published',
    NOW(),
    NOW()
),
(
    gen_random_uuid(),
    'Electronic Dance Music (EDM) Party',
    'High-energy EDM party with world-renowned DJs. Light show and special effects.',
    'party',
    'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3',
    'Las Vegas, NV',
    NOW() + INTERVAL '25 days',
    NOW() + INTERVAL '26 days',
    2000,
    65.00,
    (SELECT id FROM users WHERE email = 'organizer5@eventhub.com'),
    'published',
    NOW(),
    NOW()
),

-- Business Events
(
    gen_random_uuid(),
    'Startup Pitch Competition',
    'Watch innovative startups pitch to investors. Network with entrepreneurs and venture capitalists.',
    'business',
    'https://images.unsplash.com/photo-1556761175-b413da4baf72',
    'San Jose, CA',
    NOW() + INTERVAL '9 days',
    NOW() + INTERVAL '9 days' + INTERVAL '6 hours',
    300,
    49.00,
    (SELECT id FROM users WHERE email = 'organizer1@eventhub.com'),
    'published',
    NOW(),
    NOW()
),
(
    gen_random_uuid(),
    'Digital Marketing Summit',
    'Learn the latest digital marketing strategies from industry experts. SEO, Social Media, and Content Marketing.',
    'business',
    'https://images.unsplash.com/photo-1432888622747-4eb9a8f2c293',
    'Atlanta, GA',
    NOW() + INTERVAL '22 days',
    NOW() + INTERVAL '23 days',
    250,
    179.00,
    (SELECT id FROM users WHERE email = 'organizer1@eventhub.com'),
    'published',
    NOW(),
    NOW()
),

-- Meetup Events (Free)
(
    gen_random_uuid(),
    'Developers Meetup',
    'Casual meetup for developers to network, share knowledge, and collaborate on projects.',
    'meetup',
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c',
    'Seattle, WA',
    NOW() + INTERVAL '3 days',
    NOW() + INTERVAL '3 days' + INTERVAL '3 hours',
    50,
    0,
    (SELECT id FROM users WHERE email = 'organizer1@eventhub.com'),
    'published',
    NOW(),
    NOW()
),
(
    gen_random_uuid(),
    'Book Lovers Club',
    'Monthly book club meeting. This month: "Atomic Habits" by James Clear.',
    'meetup',
    'https://images.unsplash.com/photo-1526243741027-444d633d7365',
    'Portland, OR',
    NOW() + INTERVAL '11 days',
    NOW() + INTERVAL '11 days' + INTERVAL '2 hours',
    30,
    0,
    (SELECT id FROM users WHERE email = 'organizer2@eventhub.com'),
    'published',
    NOW(),
    NOW()
),
(
    gen_random_uuid(),
    'Hiking Adventure',
    'Group hike through beautiful mountain trails. All levels welcome. Bring water and snacks.',
    'sports',
    'https://images.unsplash.com/photo-1551632811-561732d1e306',
    'Boulder, CO',
    NOW() + INTERVAL '4 days',
    NOW() + INTERVAL '4 days' + INTERVAL '5 hours',
    20,
    0,
    (SELECT id FROM users WHERE email = 'organizer3@eventhub.com'),
    'published',
    NOW(),
    NOW()
),

-- Educational Events
(
    gen_random_uuid(),
    'Data Science Bootcamp',
    'Intensive 2-day bootcamp covering Python, Pandas, and Machine Learning basics.',
    'education',
    'https://images.unsplash.com/photo-1509228468518-180dd4864904',
    'Boston, MA',
    NOW() + INTERVAL '30 days',
    NOW() + INTERVAL '32 days',
    40,
    399.00,
    (SELECT id FROM users WHERE email = 'organizer1@eventhub.com'),
    'published',
    NOW(),
    NOW()
),
(
    gen_random_uuid(),
    'Language Exchange Night',
    'Practice languages with native speakers in a relaxed environment. All languages welcome.',
    'education',
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644',
    'New York, NY',
    NOW() + INTERVAL '5 days',
    NOW() + INTERVAL '5 days' + INTERVAL '3 hours',
    60,
    5.00,
    (SELECT id FROM users WHERE email = 'organizer2@eventhub.com'),
    'published',
    NOW(),
    NOW()
),

-- Past Events (for testing)
(
    gen_random_uuid(),
    'New Year Celebration 2024',
    'Spectacular New Year''s Eve party with live music, champagne toast, and fireworks.',
    'party',
    'https://images.unsplash.com/photo-1467810563316-b5476525c0f9',
    'Times Square, NYC',
    NOW() - INTERVAL '100 days',
    NOW() - INTERVAL '99 days',
    1000,
    150.00,
    (SELECT id FROM users WHERE email = 'organizer5@eventhub.com'),
    'completed',
    NOW() - INTERVAL '120 days',
    NOW() - INTERVAL '100 days'
),
(
    gen_random_uuid(),
    'Winter Tech Conference',
    'Annual winter technology conference with workshops and networking.',
    'conference',
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678',
    'Chicago, IL',
    NOW() - INTERVAL '60 days',
    NOW() - INTERVAL '58 days',
    300,
    249.00,
    (SELECT id FROM users WHERE email = 'organizer1@eventhub.com'),
    'completed',
    NOW() - INTERVAL '80 days',
    NOW() - INTERVAL '60 days'
),
(
    gen_random_uuid(),
    'Spring Food Fair',
    'Celebrating local cuisine with food trucks, cooking demos, and live music.',
    'food',
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5',
    'Austin, TX',
    NOW() - INTERVAL '45 days',
    NOW() - INTERVAL '43 days',
    800,
    10.00,
    (SELECT id FROM users WHERE email = 'organizer4@eventhub.com'),
    'completed',
    NOW() - INTERVAL '65 days',
    NOW() - INTERVAL '45 days'
);