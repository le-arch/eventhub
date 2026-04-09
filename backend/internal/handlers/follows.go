package handlers

import (
    "net/http"
    "time"

    "eventhub/internal/db"

    "github.com/gin-gonic/gin"
    "github.com/google/uuid"
)

// FollowUser creates a follow relationship
func FollowUser(c *gin.Context) {
    followerID, exists := c.Get("userID")
    if !exists {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
        return
    }

    followingID := c.Param("id")

    // Prevent self-following
    if followerID == followingID {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Cannot follow yourself"})
        return
    }

    // Check if already following
    var existingID uuid.UUID
    err := db.DB.QueryRow(`
        SELECT id FROM follows WHERE follower_id = $1 AND following_id = $2`,
        followerID, followingID).Scan(&existingID)

    if err == nil {
        c.JSON(http.StatusConflict, gin.H{"error": "Already following this user"})
        return
    }

    // Create follow relationship
    followID := uuid.New()
    _, err = db.DB.Exec(`
        INSERT INTO follows (id, follower_id, following_id, created_at)
        VALUES ($1, $2, $3, $4)`,
        followID, followerID, followingID, time.Now())

    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to follow user"})
        return
    }

    // Create notification for the followed user
    _, _ = db.DB.Exec(`
        INSERT INTO notifications (id, user_id, type, title, content, related_id)
        VALUES ($1, $2, 'follow', $3, $4, $5)`,
        uuid.New(), followingID, "New Follower",
        "Someone started following you", followerID)

    c.JSON(http.StatusCreated, gin.H{"message": "Successfully followed user"})
}

// UnfollowUser removes a follow relationship
func UnfollowUser(c *gin.Context) {
    followerID, exists := c.Get("userID")
    if !exists {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
        return
    }

    followingID := c.Param("id")

    _, err := db.DB.Exec(`
        DELETE FROM follows WHERE follower_id = $1 AND following_id = $2`,
        followerID, followingID)

    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to unfollow user"})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "Successfully unfollowed user"})
}

// CheckFollow checks if a user is following another user
func CheckFollow(c *gin.Context) {
    followerID, exists := c.Get("userID")
    if !exists {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
        return
    }

    followingID := c.Param("id")

    var existsFollow bool
    err := db.DB.QueryRow(`
        SELECT EXISTS(SELECT 1 FROM follows WHERE follower_id = $1 AND following_id = $2)`,
        followerID, followingID).Scan(&existsFollow)

    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to check follow status"})
        return
    }

    c.JSON(http.StatusOK, gin.H{"isFollowing": existsFollow})
}

// GetFollowers retrieves users who follow a given user
func GetFollowers(c *gin.Context) {
    userID := c.Param("id")
    limit := c.DefaultQuery("limit", "20")
    offset := c.DefaultQuery("offset", "0")

    rows, err := db.DB.Query(`
        SELECT u.id, u.name, u.avatar, u.bio, f.created_at
        FROM follows f
        JOIN users u ON f.follower_id = u.id
        WHERE f.following_id = $1
        ORDER BY f.created_at DESC
        LIMIT $2 OFFSET $3`,
        userID, limit, offset)

    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch followers"})
        return
    }
    defer rows.Close()

    var followers []gin.H
    currentUserID, _ := c.Get("userID")

    for rows.Next() {
        var id uuid.UUID
        var name, avatar, bio string
        var createdAt time.Time

        rows.Scan(&id, &name, &avatar, &bio, &createdAt)

        // Check if current user follows this follower
        var isFollowing bool
        if currentUserID != nil {
            db.DB.QueryRow(`
                SELECT EXISTS(SELECT 1 FROM follows WHERE follower_id = $1 AND following_id = $2)`,
                currentUserID, id).Scan(&isFollowing)
        }

        followers = append(followers, gin.H{
            "id":          id,
            "name":        name,
            "avatar":      avatar,
            "bio":         bio,
            "followedAt":  createdAt,
            "isFollowing": isFollowing,
        })
    }

    c.JSON(http.StatusOK, gin.H{"followers": followers})
}

// GetFollowing retrieves users that a given user follows
func GetFollowing(c *gin.Context) {
    userID := c.Param("id")
    limit := c.DefaultQuery("limit", "20")
    offset := c.DefaultQuery("offset", "0")

    rows, err := db.DB.Query(`
        SELECT u.id, u.name, u.avatar, u.bio, f.created_at
        FROM follows f
        JOIN users u ON f.following_id = u.id
        WHERE f.follower_id = $1
        ORDER BY f.created_at DESC
        LIMIT $2 OFFSET $3`,
        userID, limit, offset)

    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch following"})
        return
    }
    defer rows.Close()

    var following []gin.H
    currentUserID, _ := c.Get("userID")

    for rows.Next() {
        var id uuid.UUID
        var name, avatar, bio string
        var createdAt time.Time

        rows.Scan(&id, &name, &avatar, &bio, &createdAt)

        // Check if current user follows this user
        var isFollowing bool
        if currentUserID != nil {
            db.DB.QueryRow(`
                SELECT EXISTS(SELECT 1 FROM follows WHERE follower_id = $1 AND following_id = $2)`,
                currentUserID, id).Scan(&isFollowing)
        }

        following = append(following, gin.H{
            "id":          id,
            "name":        name,
            "avatar":      avatar,
            "bio":         bio,
            "followedAt":  createdAt,
            "isFollowing": isFollowing,
        })
    }

    c.JSON(http.StatusOK, gin.H{"following": following})
}

// GetFollowStats gets follower and following counts
func GetFollowStats(c *gin.Context) {
    userID := c.Param("id")

    var followerCount, followingCount int
    db.DB.QueryRow("SELECT COUNT(*) FROM follows WHERE following_id = $1", userID).Scan(&followerCount)
    db.DB.QueryRow("SELECT COUNT(*) FROM follows WHERE follower_id = $1", userID).Scan(&followingCount)

    c.JSON(http.StatusOK, gin.H{
        "followers": followerCount,
        "following": followingCount,
    })
}