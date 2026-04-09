package handlers

import (
    "net/http"
    "time"

    "eventhub/internal/auth"
    "eventhub/internal/db"
    "eventhub/internal/models"

    "github.com/gin-gonic/gin"
    "github.com/google/uuid"
)

// RegisterRequest defines the structure for user registration
type RegisterRequest struct {
    Email    string `json:"email" binding:"required,email"`
    Password string `json:"password" binding:"required,min=6"`
    Name     string `json:"name" binding:"required"`
}

// LoginRequest defines the structure for user login
type LoginRequest struct {
    Email    string `json:"email" binding:"required,email"`
    Password string `json:"password" binding:"required"`
}

// UpdateProfileRequest defines the structure for profile updates
type UpdateProfileRequest struct {
    Name   string `json:"name"`
    Bio    string `json:"bio"`
    Avatar string `json:"avatar"`
}

// Register handles user registration
func Register(c *gin.Context) {
    var req RegisterRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    // Check if user already exists
    var existingUser models.User
    err := db.DB.QueryRow("SELECT id FROM users WHERE email = $1", req.Email).Scan(&existingUser.ID)
    if err == nil {
        c.JSON(http.StatusConflict, gin.H{"error": "User already exists"})
        return
    }

    // Hash password
    hashedPassword, err := auth.HashPassword(req.Password)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
        return
    }

    // Create user
    userID := uuid.New()
    _, err = db.DB.Exec(`
        INSERT INTO users (id, email, password, name, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6)`,
        userID, req.Email, hashedPassword, req.Name, time.Now(), time.Now())
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
        return
    }

    // Generate JWT token
    token, err := auth.GenerateToken(userID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate token"})
        return
    }

    c.JSON(http.StatusCreated, gin.H{
        "token": token,
        "user": gin.H{
            "id":    userID,
            "email": req.Email,
            "name":  req.Name,
        },
    })
}

// Login handles user authentication
func Login(c *gin.Context) {
    var req LoginRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    var user models.User
    err := db.DB.QueryRow(`
        SELECT id, email, password, name, avatar, bio 
        FROM users WHERE email = $1`,
        req.Email).Scan(&user.ID, &user.Email, &user.Password, &user.Name, &user.Avatar, &user.Bio)
    if err != nil {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
        return
    }

    if !auth.CheckPasswordHash(req.Password, user.Password) {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
        return
    }

    token, err := auth.GenerateToken(user.ID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate token"})
        return
    }

    c.JSON(http.StatusOK, gin.H{
        "token": token,
        "user": gin.H{
            "id":     user.ID,
            "email":  user.Email,
            "name":   user.Name,
            "avatar": user.Avatar,
            "bio":    user.Bio,
        },
    })
}

// GetProfile retrieves the authenticated user's profile
func GetProfile(c *gin.Context) {
    userID, exists := c.Get("userID")
    if !exists {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
        return
    }

    var user models.User
    err := db.DB.QueryRow(`
        SELECT id, email, name, avatar, bio, created_at 
        FROM users WHERE id = $1`,
        userID).Scan(&user.ID, &user.Email, &user.Name, &user.Avatar, &user.Bio, &user.CreatedAt)
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
        return
    }

    c.JSON(http.StatusOK, gin.H{"user": user})
}

// UpdateProfile updates the authenticated user's profile
func UpdateProfile(c *gin.Context) {
    userID, exists := c.Get("userID")
    if !exists {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
        return
    }

    var req UpdateProfileRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    _, err := db.DB.Exec(`
        UPDATE users 
        SET name = COALESCE($1, name), 
            bio = COALESCE($2, bio),
            avatar = COALESCE($3, avatar),
            updated_at = NOW()
        WHERE id = $4`,
        req.Name, req.Bio, req.Avatar, userID)

    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update profile"})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "Profile updated successfully"})
}