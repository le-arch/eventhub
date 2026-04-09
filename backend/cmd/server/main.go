package main

import (
	"log"
	"os"
	"time"

	"eventhub/internal/db"
	"eventhub/internal/handlers"
	"eventhub/internal/middleware"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	// Initialize database connection
	if err := db.Connect(); err != nil {
		log.Fatal("Failed to connect database:", err)
	}
	defer db.Close()

	// Create Gin router
	r := gin.Default()

	// CORS configuration
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:3000", "http://localhost:5173"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization", "X-Session-ID", "Accept"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	// Serve uploaded files
	r.Static("/uploads", "./uploads")

	// Health check
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	// ================= PUBLIC ROUTES =================

	auth := r.Group("/api/auth")
	{
		auth.POST("/register", handlers.Register)
		auth.POST("/login", handlers.Login)
	}

	// Events
	r.GET("/api/events", handlers.GetEvents)
	r.GET("/api/events/:id", handlers.GetEvents) // ✅ FIXED
	r.GET("/api/events/:id/comments", handlers.GetComments)

	// Categories
	r.GET("/api/categories", handlers.GetCategories)
	r.GET("/api/categories/:slug", handlers.GetCategory)

	// Users
	r.GET("/api/users/:id/followers", handlers.GetFollowers)
	r.GET("/api/users/:id/following", handlers.GetFollowing)
	r.GET("/api/users/:id/follow/stats", handlers.GetFollowStats)

	// ================= PROTECTED ROUTES =================

	protected := r.Group("/api")
	protected.Use(middleware.AuthMiddleware())
	{
		protected.GET("/profile", handlers.GetProfile)
		protected.PUT("/profile", handlers.UpdateProfile)

		protected.POST("/upload", handlers.UploadImage)

		protected.POST("/events", handlers.CreateEvent)
		protected.PUT("/events/:id", handlers.UpdateEvent)
		protected.DELETE("/events/:id", handlers.DeleteEvent)
		protected.POST("/events/:id/rsvp", handlers.RSVPToEvent)
		protected.POST("/events/:id/comments", handlers.AddComment)
		protected.POST("/events/:id/save", handlers.SaveEvent)
		protected.DELETE("/events/:id/save", handlers.UnsaveEvent)

		protected.GET("/saved", handlers.GetSavedEvents)

		protected.POST("/users/:id/follow", handlers.FollowUser)
		protected.DELETE("/users/:id/follow", handlers.UnfollowUser)
		protected.GET("/users/:id/follow/status", handlers.CheckFollow)

		protected.GET("/notifications", handlers.GetNotifications)
		protected.PUT("/notifications/:id/read", handlers.MarkNotificationRead)
		protected.PUT("/notifications/read-all", handlers.MarkAllNotificationsRead)
		protected.DELETE("/notifications/:id", handlers.DeleteNotification)

		protected.POST("/categories", handlers.CreateCategory)
		protected.PUT("/categories/:id", handlers.UpdateCategory)
		protected.DELETE("/categories/:id", handlers.DeleteCategory)
	}

	// Start server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server starting on port %s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}