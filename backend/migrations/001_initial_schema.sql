-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- USER TABLE
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    avatar TEXT,
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- CATEGORIES TABLE
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50),
    color VARCHAR(7) DEFAULT '#6366f1',
    parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- EVENTS TABLE
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(50) NOT NULL,
    image_url TEXT,
    location VARCHAR(500) NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    capacity INTEGER,
    price DECIMAL(10, 2),
    organizer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'published',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ATENDEES TABLE
CREATE TABLE attendees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'going',
    tickets INTEGER DEFAULT 1,
    checked_in BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(event_id, user_id)
);

-- COMMENTS TABLE
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- SAVED EVENTS TABLE
CREATE TABLE saved_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(event_id, user_id)
);

-- FOLLOWS TABLE
CREATE TABLE follows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    follower_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    following_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(follower_id, following_id)
);

-- NOTIFICATIONS TABLE
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    related_id UUID,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- EMAIL LOGS TABLE
CREATE TABLE email_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    to_email VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    error TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    sent_at TIMESTAMP WITH TIME ZONE
);

-- EVENTS VIEW TABLE (ANALYTICS)
CREATE TABLE event_views (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    session_id VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- INDEXES FOR PERFORMANCE
CREATE INDEX idx_events_start_time ON events(start_time);
CREATE INDEX idx_events_category ON events(category);
CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_attendees_event_id ON attendees(event_id);
CREATE INDEX idx_attendees_user_id ON attendees(user_id);
CREATE INDEX idx_comments_event_id ON comments(event_id);
CREATE INDEX idx_saved_events_user_id ON saved_events(user_id);
CREATE INDEX idx_follows_follower ON follows(follower_id);
CREATE INDEX idx_follows_following ON follows(following_id);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);
CREATE INDEX idx_categories_parent ON categories(parent_id);
CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_event_views_event_id ON event_views(event_id);
CREATE INDEX idx_event_views_session ON event_views(session_id);

-- TRIGGERS for timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

--  DEFAULT CATEGORIES
INSERT INTO categories (id, name, slug, description, icon, color, display_order) VALUES
    (uuid_generate_v4(), 'Conference', 'conference', 'Professional conferences and summits', 'business', '#6366f1', 1),
    (uuid_generate_v4(), 'Workshop', 'workshop', 'Hands-on learning sessions', 'school', '#10b981', 2),
    (uuid_generate_v4(), 'Meetup', 'meetup', 'Casual gatherings and networking', 'group', '#f59e0b', 3),
    (uuid_generate_v4(), 'Party', 'party', 'Celebrations and social events', 'celebration', '#ec489a', 4),
    (uuid_generate_v4(), 'Concert', 'concert', 'Live music performances', 'music_note', '#ef4444', 5),
    (uuid_generate_v4(), 'Sports', 'sports', 'Sports events and activities', 'sports_soccer', '#14b8a6', 6),
    (uuid_generate_v4(), 'Food', 'food', 'Food festivals and culinary events', 'restaurant', '#f97316', 7),
    (uuid_generate_v4(), 'Art', 'art', 'Art exhibitions and creative events', 'palette', '#a855f7', 8),
    (uuid_generate_v4(), 'Tech', 'tech', 'Technology and innovation events', 'code', '#3b82f6', 9),
    (uuid_generate_v4(), 'Business', 'business', 'Business networking and seminars', 'analytics', '#06b6d4', 10),
    (uuid_generate_v4(), 'Education', 'education', 'Educational talks and courses', 'menu_book', '#84cc16', 11),
    (uuid_generate_v4(), 'Health', 'health', 'Wellness and health events', 'favorite', '#6b7280', 12);

-- NOTIFICATION TRIGGERS

-- Notify followers when a user creates a new event
CREATE OR REPLACE FUNCTION notify_followers_on_event() RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO notifications (id, user_id, type, title, content, related_id)
    SELECT 
        uuid_generate_v4(),
        f.follower_id,
        'new_event',
        (SELECT name FROM users WHERE id = NEW.organizer_id) || ' created a new event',
        'Check out "' || NEW.title || '" happening on ' || to_char(NEW.start_time, 'Mon DD, YYYY'),
        NEW.id
    FROM follows f
    WHERE f.following_id = NEW.organizer_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER event_created_notify_followers
    AFTER INSERT ON events
    FOR EACH ROW
    EXECUTE FUNCTION notify_followers_on_event();

-- Notify organizer when someone RSVPs
CREATE OR REPLACE FUNCTION notify_on_rsvp() RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'going' THEN
        INSERT INTO notifications (id, user_id, type, title, content, related_id)
        SELECT 
            uuid_generate_v4(),
            e.organizer_id,
            'rsvp',
            'New RSVP for your event',
            (SELECT name FROM users WHERE id = NEW.user_id) || ' is attending ' || e.title,
            NEW.id
        FROM events e
        WHERE e.id = NEW.event_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER rsvp_created_notify_organizer
    AFTER INSERT ON attendees
    FOR EACH ROW
    EXECUTE FUNCTION notify_on_rsvp();

-- Notify when someone comments
CREATE OR REPLACE FUNCTION notify_on_comment() RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO notifications (id, user_id, type, title, content, related_id)
    SELECT DISTINCT
        uuid_generate_v4(),
        u.id,
        'comment',
        'New comment on an event',
        (SELECT name FROM users WHERE id = NEW.user_id) || ' commented on ' || e.title,
        NEW.id
    FROM users u
    CROSS JOIN events e
    WHERE e.id = NEW.event_id
    AND u.id IN (e.organizer_id, (SELECT user_id FROM attendees WHERE event_id = NEW.event_id))
    AND u.id != NEW.user_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER comment_created_notify
    AFTER INSERT ON comments
    FOR EACH ROW
    EXECUTE FUNCTION notify_on_comment();