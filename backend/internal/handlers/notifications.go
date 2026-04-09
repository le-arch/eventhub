package handlers

import (
    "database/sql"
    "net/http"
    "time"

    "eventhub/internal/db"

    "github.com/gin-gonic/gin"
    "github.com/google/uuid"
)

// GetNotifications retrieves all notifications for the authenticated user
func GetNotifications(c *gin.Context) {
    userID, exists := c.Get("userID")
    if !exists {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
        return
    }

    limit := c.DefaultQuery("limit", "50")
    offset := c.DefaultQuery("offset", "0")

    rows, err := db.DB.Query(`
        SELECT id, type, title, content, related_id, is_read, created_at
        FROM notifications
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3`,
        userID, limit, offset)

    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch notifications"})
        return
    }
    defer rows.Close()

    var notifications []gin.H
    for rows.Next() {
        var id uuid.UUID
        var ntype, title, content string
        var relatedID sql.NullString
        var isRead bool
        var createdAt time.Time

        rows.Scan(&id, &ntype, &title, &content, &relatedID, &isRead, &createdAt)

        notification := gin.H{
            "id":        id,
            "type":      ntype,
            "title":     title,
            "content":   content,
            "isRead":    isRead,
            "createdAt": createdAt,
        }

        if relatedID.Valid {
            notification["relatedId"] = relatedID.String
        }

        notifications = append(notifications, notification)
    }

    // Get unread count
    var unreadCount int
    db.DB.QueryRow(`
        SELECT COUNT(*) FROM notifications 
        WHERE user_id = $1 AND is_read = false`,
        userID).Scan(&unreadCount)

    c.JSON(http.StatusOK, gin.H{
        "notifications": notifications,
        "unreadCount":   unreadCount,
    })
}

// MarkNotificationRead marks a single notification as read
func MarkNotificationRead(c *gin.Context) {
    userID, exists := c.Get("userID")
    if !exists {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
        return
    }

    notificationID := c.Param("id")

    result, err := db.DB.Exec(`
        UPDATE notifications 
        SET is_read = true 
        WHERE id = $1 AND user_id = $2`,
        notificationID, userID)

    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to mark notification as read"})
        return
    }

    rowsAffected, _ := result.RowsAffected()
    if rowsAffected == 0 {
        c.JSON(http.StatusNotFound, gin.H{"error": "Notification not found"})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "Notification marked as read"})
}

// MarkAllNotificationsRead marks all notifications as read for the user
func MarkAllNotificationsRead(c *gin.Context) {
    userID, exists := c.Get("userID")
    if !exists {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
        return
    }

    _, err := db.DB.Exec(`
        UPDATE notifications 
        SET is_read = true 
        WHERE user_id = $1 AND is_read = false`,
        userID)

    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to mark notifications as read"})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "All notifications marked as read"})
}

// DeleteNotification deletes a notification
func DeleteNotification(c *gin.Context) {
    userID, exists := c.Get("userID")
    if !exists {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
        return
    }

    notificationID := c.Param("id")

    result, err := db.DB.Exec(`
        DELETE FROM notifications 
        WHERE id = $1 AND user_id = $2`,
        notificationID, userID)

    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete notification"})
        return
    }

    rowsAffected, _ := result.RowsAffected()
    if rowsAffected == 0 {
        c.JSON(http.StatusNotFound, gin.H{"error": "Notification not found"})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "Notification deleted"})
}