package handlers

import (
    "database/sql"
    "net/http"
    "strconv"
    "time"

    "eventhub/internal/db"
    "eventhub/internal/models"

    "github.com/gin-gonic/gin"
    "github.com/google/uuid"
)

// CreateEventRequest defines the structure for creating an event
type CreateEventRequest struct {
    Title       string  `json:"title" binding:"required"`
    Description string  `json:"description" binding:"required"`
    Category    string  `json:"category" binding:"required"`
    ImageURL    string  `json:"imageUrl"`
    Location    string  `json:"location" binding:"required"`
    StartTime   string  `json:"startTime" binding:"required"`
    EndTime     string  `json:"endTime" binding:"required"`
    Capacity    int     `json:"capacity"`
    Price       *float64 `json:"price"`
}

// UpdateEventRequest defines the structure for updating an event
type UpdateEventRequest struct {
    Title       string  `json:"title"`
    Description string  `json:"description"`
    Category    string  `json:"category"`
    ImageURL    string  `json:"imageUrl"`
    Location    string  `json:"location"`
    StartTime   string  `json:"startTime"`
    EndTime     string  `json:"endTime"`
    Capacity    int     `json:"capacity"`
    Price       *float64 `json:"price"`
    Status      string  `json:"status"`
}

// CreateEvent creates a new event
func CreateEvent(c *gin.Context) {
    userID, exists := c.Get("userID")
    if !exists {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
        return
    }

    var req CreateEventRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    // Parse dates
    startTime, err := time.Parse(time.RFC3339, req.StartTime)
    if err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid start time format"})
        return
    }

    endTime, err := time.Parse(time.RFC3339, req.EndTime)
    if err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid end time format"})
        return
    }

    eventID := uuid.New()
    var price sql.NullFloat64
    if req.Price != nil {
        price.Float64 = *req.Price
        price.Valid = true
    }

    _, err = db.DB.Exec(`
        INSERT INTO events (
            id, title, description, category, image_url, location,
            start_time, end_time, capacity, price,
            organizer_id, status, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        eventID, req.Title, req.Description, req.Category, req.ImageURL, req.Location,
        startTime, endTime, req.Capacity, price,
        userID, "published", time.Now(), time.Now())
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create event"})
        return
    }

    c.JSON(http.StatusCreated, gin.H{
        "id":      eventID,
        "message": "Event created successfully",
    })
}

// GetEvents retrieves a list of events with pagination and filtering
func GetEvents(c *gin.Context) {
    category := c.Query("category")
    limit := c.DefaultQuery("limit", "20")
    offset := c.DefaultQuery("offset", "0")

    query := `
        SELECT 
            e.id, e.title, e.description, e.category, e.image_url, e.location,
            e.start_time, e.end_time, e.capacity, e.price,
            e.organizer_id, e.status, e.created_at, e.updated_at,
            u.name as organizer_name, u.avatar as organizer_avatar,
            COUNT(DISTINCT a.id) as attendee_count,
            COUNT(DISTINCT c.id) as comment_count
        FROM events e
        LEFT JOIN users u ON e.organizer_id = u.id
        LEFT JOIN attendees a ON e.id = a.event_id AND a.status = 'going'
        LEFT JOIN comments c ON e.id = c.event_id
        WHERE e.status = 'published'
    `

    args := []interface{}{}
    argCount := 1

    if category != "" {
        query += " AND e.category = $" + strconv.Itoa(argCount)
        args = append(args, category)
        argCount++
    }

    query += " GROUP BY e.id, u.name, u.avatar ORDER BY e.start_time ASC LIMIT $" + strconv.Itoa(argCount) + " OFFSET $" + strconv.Itoa(argCount+1)
    args = append(args, limit, offset)

    rows, err := db.DB.Query(query, args...)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch events"})
        return
    }
    defer rows.Close()

    var events []gin.H
    for rows.Next() {
        var e models.Event
        var organizerName, organizerAvatar sql.NullString
        var attendeeCount, commentCount int

        err := rows.Scan(
            &e.ID, &e.Title, &e.Description, &e.Category, &e.ImageURL, &e.Location,
            &e.StartTime, &e.EndTime, &e.Capacity, &e.Price,
            &e.OrganizerID, &e.Status, &e.CreatedAt, &e.UpdatedAt,
            &organizerName, &organizerAvatar, &attendeeCount, &commentCount)
        if err != nil {
            continue
        }

        events = append(events, gin.H{
            "id":               e.ID,
            "title":            e.Title,
            "description":      e.Description,
            "category":         e.Category,
            "imageUrl":         e.ImageURL,
            "location":         e.Location,
            "startTime":        e.StartTime,
            "endTime":          e.EndTime,
            "capacity":         e.Capacity,
            "price":            e.Price.Float64,
            "organizerId":      e.OrganizerID,
            "organizerName":    organizerName.String,
            "organizerAvatar":  organizerAvatar.String,
            "attendeeCount":    attendeeCount,
            "commentCount":     commentCount,
            "status":           e.Status,
            "createdAt":        e.CreatedAt,
        })
    }

    c.JSON(http.StatusOK, gin.H{"events": events, "count": len(events)})
}

// GetEvent retrieves a single event by ID
func GetEvent(c *gin.Context) {
    eventID := c.Param("id")

    var e models.Event
    var organizerName, organizerAvatar sql.NullString
    var attendeeCount, commentCount int

    err := db.DB.QueryRow(`
        SELECT 
            e.id, e.title, e.description, e.category, e.image_url, e.location,
            e.start_time, e.end_time, e.capacity, e.price,
            e.organizer_id, e.status, e.created_at, e.updated_at,
            u.name as organizer_name, u.avatar as organizer_avatar,
            COUNT(DISTINCT a.id) as attendee_count,
            COUNT(DISTINCT c.id) as comment_count
        FROM events e
        LEFT JOIN users u ON e.organizer_id = u.id
        LEFT JOIN attendees a ON e.id = a.event_id AND a.status = 'going'
        LEFT JOIN comments c ON e.id = c.event_id
        WHERE e.id = $1
        GROUP BY e.id, u.name, u.avatar`,
        eventID).Scan(
        &e.ID, &e.Title, &e.Description, &e.Category, &e.ImageURL, &e.Location,
        &e.StartTime, &e.EndTime, &e.Capacity, &e.Price,
        &e.OrganizerID, &e.Status, &e.CreatedAt, &e.UpdatedAt,
        &organizerName, &organizerAvatar, &attendeeCount, &commentCount)

    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Event not found"})
        return
    }

    // Get attendees
    attendees, _ := getEventAttendees(eventID)

    c.JSON(http.StatusOK, gin.H{
        "event": gin.H{
            "id":               e.ID,
            "title":            e.Title,
            "description":      e.Description,
            "category":         e.Category,
            "imageUrl":         e.ImageURL,
            "location":         e.Location,
            "startTime":        e.StartTime,
            "endTime":          e.EndTime,
            "capacity":         e.Capacity,
            "price":            e.Price.Float64,
            "organizerId":      e.OrganizerID,
            "organizerName":    organizerName.String,
            "organizerAvatar":  organizerAvatar.String,
            "attendeeCount":    attendeeCount,
            "commentCount":     commentCount,
            "attendees":        attendees,
            "status":           e.Status,
            "createdAt":        e.CreatedAt,
        },
    })
}

// getEventAttendees retrieves the list of attendees for an event
func getEventAttendees(eventID string) ([]gin.H, error) {
    rows, err := db.DB.Query(`
        SELECT u.id, u.name, u.avatar, a.status, a.tickets
        FROM attendees a
        JOIN users u ON a.user_id = u.id
        WHERE a.event_id = $1 AND a.status = 'going'
        LIMIT 50`,
        eventID)
    if err != nil {
        return nil, err
    }
    defer rows.Close()

    var attendees []gin.H
    for rows.Next() {
        var id uuid.UUID
        var name, avatar string
        var status string
        var tickets int

        rows.Scan(&id, &name, &avatar, &status, &tickets)
        attendees = append(attendees, gin.H{
            "id":      id,
            "name":    name,
            "avatar":  avatar,
            "status":  status,
            "tickets": tickets,
        })
    }

    return attendees, nil
}

// RSVPToEvent handles user RSVP to an event
func RSVPToEvent(c *gin.Context) {
    userID, exists := c.Get("userID")
    if !exists {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
        return
    }

    eventID := c.Param("id")
    var req struct {
        Status  string `json:"status" binding:"required,oneof=going interested not-going"`
        Tickets int    `json:"tickets"`
    }

    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    if req.Tickets == 0 {
        req.Tickets = 1
    }

    // Check if already RSVP'd
    var existingStatus string
    err := db.DB.QueryRow(`
        SELECT status FROM attendees WHERE event_id = $1 AND user_id = $2`,
        eventID, userID).Scan(&existingStatus)

    if err == nil {
        // Update existing RSVP
        _, err = db.DB.Exec(`
            UPDATE attendees SET status = $1, tickets = $2 WHERE event_id = $3 AND user_id = $4`,
            req.Status, req.Tickets, eventID, userID)
    } else {
        // Create new RSVP
        _, err = db.DB.Exec(`
            INSERT INTO attendees (id, event_id, user_id, status, tickets)
            VALUES ($1, $2, $3, $4, $5)`,
            uuid.New(), eventID, userID, req.Status, req.Tickets)
    }

    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to RSVP"})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "RSVP updated successfully"})
}

// AddComment adds a comment to an event
func AddComment(c *gin.Context) {
    userID, exists := c.Get("userID")
    if !exists {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
        return
    }

    eventID := c.Param("id")
    var req struct {
        Content string `json:"content" binding:"required"`
    }

    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    commentID := uuid.New()
    _, err := db.DB.Exec(`
        INSERT INTO comments (id, event_id, user_id, content, created_at)
        VALUES ($1, $2, $3, $4, $5)`,
        commentID, eventID, userID, req.Content, time.Now())
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to add comment"})
        return
    }

    // Get user info for response
    var userName, userAvatar string
    db.DB.QueryRow(`SELECT name, avatar FROM users WHERE id = $1`, userID).Scan(&userName, &userAvatar)

    c.JSON(http.StatusCreated, gin.H{
        "id":         commentID,
        "content":    req.Content,
        "userId":     userID,
        "userName":   userName,
        "userAvatar": userAvatar,
        "createdAt":  time.Now(),
    })
}

// GetComments retrieves comments for an event
func GetComments(c *gin.Context) {
    eventID := c.Param("id")
    limit := c.DefaultQuery("limit", "50")
    offset := c.DefaultQuery("offset", "0")

    rows, err := db.DB.Query(`
        SELECT c.id, c.content, c.created_at,
               u.id, u.name, u.avatar
        FROM comments c
        JOIN users u ON c.user_id = u.id
        WHERE c.event_id = $1
        ORDER BY c.created_at DESC
        LIMIT $2 OFFSET $3`,
        eventID, limit, offset)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch comments"})
        return
    }
    defer rows.Close()

    var comments []gin.H
    for rows.Next() {
        var commentID uuid.UUID
        var content string
        var createdAt time.Time
        var userID uuid.UUID
        var userName, userAvatar string

        rows.Scan(&commentID, &content, &createdAt, &userID, &userName, &userAvatar)

        comments = append(comments, gin.H{
            "id":        commentID,
            "content":   content,
            "createdAt": createdAt,
            "user": gin.H{
                "id":     userID,
                "name":   userName,
                "avatar": userAvatar,
            },
        })
    }

    c.JSON(http.StatusOK, gin.H{"comments": comments, "count": len(comments)})
}

// SaveEvent saves an event to user's saved list
func SaveEvent(c *gin.Context) {
    userID, exists := c.Get("userID")
    if !exists {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
        return
    }

    eventID := c.Param("id")

    // Check if already saved
    var existingID uuid.UUID
    err := db.DB.QueryRow(`
        SELECT id FROM saved_events WHERE event_id = $1 AND user_id = $2`,
        eventID, userID).Scan(&existingID)

    if err == nil {
        c.JSON(http.StatusConflict, gin.H{"error": "Event already saved"})
        return
    }

    _, err = db.DB.Exec(`
        INSERT INTO saved_events (id, event_id, user_id, created_at)
        VALUES ($1, $2, $3, $4)`,
        uuid.New(), eventID, userID, time.Now())
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save event"})
        return
    }

    c.JSON(http.StatusCreated, gin.H{"message": "Event saved successfully"})
}

// UnsaveEvent removes an event from user's saved list
func UnsaveEvent(c *gin.Context) {
    userID, exists := c.Get("userID")
    if !exists {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
        return
    }

    eventID := c.Param("id")

    _, err := db.DB.Exec(`
        DELETE FROM saved_events WHERE event_id = $1 AND user_id = $2`,
        eventID, userID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to unsave event"})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "Event removed from saved"})
}

// GetSavedEvents retrieves the user's saved events
func GetSavedEvents(c *gin.Context) {
    userID, exists := c.Get("userID")
    if !exists {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
        return
    }

    rows, err := db.DB.Query(`
        SELECT e.id, e.title, e.description, e.category, e.image_url, e.location,
               e.start_time, e.end_time, e.price, e.organizer_id,
               u.name as organizer_name
        FROM saved_events s
        JOIN events e ON s.event_id = e.id
        JOIN users u ON e.organizer_id = u.id
        WHERE s.user_id = $1
        ORDER BY s.created_at DESC`,
        userID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch saved events"})
        return
    }
    defer rows.Close()

    var events []gin.H
    for rows.Next() {
        var e models.Event
        var organizerName string
        var price sql.NullFloat64

        rows.Scan(&e.ID, &e.Title, &e.Description, &e.Category, &e.ImageURL, &e.Location,
            &e.StartTime, &e.EndTime, &price, &e.OrganizerID, &organizerName)

        events = append(events, gin.H{
            "id":            e.ID,
            "title":         e.Title,
            "description":   e.Description,
            "category":      e.Category,
            "imageUrl":      e.ImageURL,
            "location":      e.Location,
            "startTime":     e.StartTime,
            "endTime":       e.EndTime,
            "price":         price.Float64,
            "organizerId":   e.OrganizerID,
            "organizerName": organizerName,
        })
    }

    c.JSON(http.StatusOK, gin.H{"events": events})
}

// UpdateEvent updates an existing event
func UpdateEvent(c *gin.Context) {
    userID, exists := c.Get("userID")
    if !exists {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
        return
    }

    eventID := c.Param("id")

    // Verify user owns the event
    var organizerID uuid.UUID
    err := db.DB.QueryRow("SELECT organizer_id FROM events WHERE id = $1", eventID).Scan(&organizerID)
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Event not found"})
        return
    }

    if organizerID != userID {
        c.JSON(http.StatusForbidden, gin.H{"error": "You don't own this event"})
        return
    }

    var req UpdateEventRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    // Parse dates if provided
    var startTime, endTime time.Time
    if req.StartTime != "" {
        startTime, err = time.Parse(time.RFC3339, req.StartTime)
        if err != nil {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid start time format"})
            return
        }
    }

    if req.EndTime != "" {
        endTime, err = time.Parse(time.RFC3339, req.EndTime)
        if err != nil {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid end time format"})
            return
        }
    }

    // Build update query dynamically
    query := "UPDATE events SET updated_at = NOW()"
    args := []interface{}{}
    argCount := 1

    if req.Title != "" {
        query += ", title = $" + strconv.Itoa(argCount)
        args = append(args, req.Title)
        argCount++
    }
    if req.Description != "" {
        query += ", description = $" + strconv.Itoa(argCount)
        args = append(args, req.Description)
        argCount++
    }
    if req.Category != "" {
        query += ", category = $" + strconv.Itoa(argCount)
        args = append(args, req.Category)
        argCount++
    }
    if req.ImageURL != "" {
        query += ", image_url = $" + strconv.Itoa(argCount)
        args = append(args, req.ImageURL)
        argCount++
    }
    if req.Location != "" {
        query += ", location = $" + strconv.Itoa(argCount)
        args = append(args, req.Location)
        argCount++
    }
    if !startTime.IsZero() {
        query += ", start_time = $" + strconv.Itoa(argCount)
        args = append(args, startTime)
        argCount++
    }
    if !endTime.IsZero() {
        query += ", end_time = $" + strconv.Itoa(argCount)
        args = append(args, endTime)
        argCount++
    }
    if req.Capacity != 0 {
        query += ", capacity = $" + strconv.Itoa(argCount)
        args = append(args, req.Capacity)
        argCount++
    }
    if req.Price != nil {
        var price sql.NullFloat64
        price.Float64 = *req.Price
        price.Valid = true
        query += ", price = $" + strconv.Itoa(argCount)
        args = append(args, price)
        argCount++
    }
    if req.Status != "" {
        query += ", status = $" + strconv.Itoa(argCount)
        args = append(args, req.Status)
        argCount++
    }

    query += " WHERE id = $" + strconv.Itoa(argCount)
    args = append(args, eventID)

    _, err = db.DB.Exec(query, args...)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update event"})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "Event updated successfully"})
}

// DeleteEvent deletes an event
func DeleteEvent(c *gin.Context) {
    userID, exists := c.Get("userID")
    if !exists {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
        return
    }

    eventID := c.Param("id")

    // Verify user owns the event
    var organizerID uuid.UUID
    err := db.DB.QueryRow("SELECT organizer_id FROM events WHERE id = $1", eventID).Scan(&organizerID)
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Event not found"})
        return
    }

    if organizerID != userID {
        c.JSON(http.StatusForbidden, gin.H{"error": "You don't own this event"})
        return
    }

    _, err = db.DB.Exec("DELETE FROM events WHERE id = $1", eventID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete event"})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "Event deleted successfully"})
}