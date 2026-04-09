package handlers

import (
    "fmt"
    "net/http"
    "os"
    "path/filepath"
    "strings"
    "time"

    "github.com/gin-gonic/gin"
    "github.com/google/uuid"
)

// UploadImage handles image file upload from the client
func UploadImage(c *gin.Context) {
    // Get the uploaded file from the request
    file, err := c.FormFile("image")
    if err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "No image file provided"})
        return
    }

    // Validate file size (max 5MB)
    const maxFileSize = 5 * 1024 * 1024 // 5MB
    if file.Size > maxFileSize {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Image too large. Maximum size is 5MB"})
        return
    }

    // Validate file type
    allowedTypes := map[string]bool{
        "image/jpeg": true,
        "image/jpg":  true,
        "image/png":  true,
        "image/webp": true,
        "image/gif":  true,
    }

    contentType := file.Header.Get("Content-Type")
    if !allowedTypes[contentType] {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid file type. Only JPEG, PNG, WEBP, and GIF are allowed"})
        return
    }

    // Generate a unique filename
    ext := filepath.Ext(file.Filename)
    filename := fmt.Sprintf("%d_%s%s", time.Now().Unix(), uuid.New().String(), ext)

    // Create uploads directory if it doesn't exist
    uploadDir := "./uploads"
    if err := os.MkdirAll(uploadDir, 0755); err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create upload directory"})
        return
    }

    // Save the file to disk
    filePath := filepath.Join(uploadDir, filename)
    if err := c.SaveUploadedFile(file, filePath); err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save image"})
        return
    }

    // Generate the URL for the uploaded image
    imageURL := fmt.Sprintf("/uploads/%s", filename)

    c.JSON(http.StatusOK, gin.H{
        "url":      imageURL,
        "filename": filename,
        "message":  "Image uploaded successfully",
    })
}

// GetUploadedImage serves the uploaded image file
func GetUploadedImage(c *gin.Context) {
    filename := c.Param("filename")

    // Security: Prevent directory traversal attacks
    if strings.Contains(filename, "..") || strings.Contains(filename, "/") {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid filename"})
        return
    }

    filePath := filepath.Join("./uploads", filename)

    if _, err := os.Stat(filePath); os.IsNotExist(err) {
        c.JSON(http.StatusNotFound, gin.H{"error": "Image not found"})
        return
    }

    c.File(filePath)
}