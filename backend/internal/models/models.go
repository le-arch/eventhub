package models

import (
	"database/sql"
	"time"

	"github.com/google/uuid"
)

// user represents a registered user in the system
type User struct{
	ID  uuid.UUID `json:"id" db:"id" `
	Email string `json:"email" db:"email" `
	Password string `json:"-" db:"password" `
	Name string `json:"name" db:"name" `
	Avatar string `json:"avatar" db:"avatar" `
	Bio string `json:"bio" db:"bio" `
	CreatedAt time.Time `json:"createdAt" db:"created_at" `
	UpdatedAt time.Time `json:"updatedAt" db:"updated_at" `
}

// event represents a single event created by a user
type Event struct {
	ID        uuid.UUID  `json:"id" db:"id" `
	Title       string  `json:"title" db:"title" `
	Description string  `json:"description" db:"description" `
	Category   string  `json:"category" db:"category" `
	ImageURL   string `json:"imageUrl" db:"image_url" `
	Location   string `json:"location" db:"location" `
	StartTime  time.Time `json:"StartTime" db:"start_time" `
	EndTime    time.Time `json:"endTime" db:"end_time" `
	Capacity   int `json:"capacity" db:"capacity" `
	Price   sql.NullFloat64 `json:"price" db:"price" `
	OrganizerID uuid.UUID `json:"organizerId" db:"organizer_id" `
	Status      string         `json:"status" db:"status"`
    CreatedAt   time.Time      `json:"createdAt" db:"created_at"`
    UpdatedAt   time.Time      `json:"updatedAt" db:"updated_at"`
}

// attendee represents a user's RSVP to an event
type Attendee struct {
	 ID        uuid.UUID `json:"id" db:"id"`
    EventID   uuid.UUID `json:"eventId" db:"event_id"`
    UserID    uuid.UUID `json:"userId" db:"user_id"`
    Status    string    `json:"status" db:"status"`
    Tickets   int       `json:"tickets" db:"tickets"`
    CheckedIn bool      `json:"checkedIn" db:"checked_in"`
    CreatedAt time.Time `json:"createdAt" db:"created_at"`
}

// comment represents a comment on an event
type Comment struct {
	ID   uuid.UUID `json:"id" db:"id"`
    EventID   uuid.UUID `json:"eventId" db:"event_id"`
    UserID    uuid.UUID `json:"userId" db:"user_id"`
    Content   string    `json:"content" db:"content"`
    CreatedAt time.Time `json:"createdAt" db:"created_at"`
}

// category represents an event category
type Category struct {
    ID          uuid.UUID  `json:"id" db:"id"`
    Name        string     `json:"name" db:"name"`
    Slug        string     `json:"slug" db:"slug"`
    Description string     `json:"description" db:"description"`
    Icon        string     `json:"icon" db:"icon"`
    Color       string     `json:"color" db:"color"`
    ParentID    *uuid.UUID `json:"parentId" db:"parent_id"`
    IsActive    bool       `json:"isActive" db:"is_active"`
    DisplayOrder int       `json:"displayOrder" db:"display_order"`
    CreatedAt   time.Time  `json:"createdAt" db:"created_at"`
    UpdatedAt   time.Time  `json:"updatedAt" db:"updated_at"`
}

// Follow represents a user following another user
type Follow struct {
    ID          uuid.UUID `json:"id" db:"id"`
    FollowerID  uuid.UUID `json:"followerId" db:"follower_id"`
    FollowingID uuid.UUID `json:"followingId" db:"following_id"`
    CreatedAt   time.Time `json:"createdAt" db:"created_at"`
}

// notification represents a user notification
type Notification struct {
    ID        uuid.UUID  `json:"id" db:"id"`
    UserID    uuid.UUID  `json:"userId" db:"user_id"`
    Type      string     `json:"type" db:"type"`
    Title     string     `json:"title" db:"title"`
    Content   string     `json:"content" db:"content"`
    RelatedID *uuid.UUID `json:"relatedId" db:"related_id"`
    IsRead    bool       `json:"isRead" db:"is_read"`
    CreatedAt time.Time  `json:"createdAt" db:"created_at"`
}

// EmailLog tracks email notifications sent
type EmailLog struct {
    ID        uuid.UUID  `json:"id" db:"id"`
    To        string     `json:"to" db:"to"`
    Subject   string     `json:"subject" db:"subject"`
    Body      string     `json:"body" db:"body"`
    Status    string     `json:"status" db:"status"`
    Error     string     `json:"error" db:"error"`
    CreatedAt time.Time  `json:"createdAt" db:"created_at"`
    SentAt    *time.Time `json:"sentAt" db:"sent_at"`
}