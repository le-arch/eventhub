package handlers

import (
    "database/sql"
    "net/http"
    "strings"
    "time"

    "eventhub/internal/db"
    "eventhub/internal/models"

    "github.com/gin-gonic/gin"
    "github.com/google/uuid"
)

// CreateCategoryRequest defines the structure for creating a category
type CreateCategoryRequest struct {
    Name         string     `json:"name" binding:"required"`
    Description  string     `json:"description"`
    Icon         string     `json:"icon"`
    Color        string     `json:"color"`
    ParentID     *uuid.UUID `json:"parentId"`
    DisplayOrder int        `json:"displayOrder"`
}

// GetCategories retrieves all active categories
func GetCategories(c *gin.Context) {
    rows, err := db.DB.Query(`
        SELECT id, name, slug, description, icon, color, parent_id, is_active, display_order, created_at, updated_at
        FROM categories
        WHERE is_active = true
        ORDER BY display_order ASC, name ASC`)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch categories"})
        return
    }
    defer rows.Close()

    var categories []gin.H
    for rows.Next() {
        var cat models.Category
        var parentID sql.NullString
        err := rows.Scan(&cat.ID, &cat.Name, &cat.Slug, &cat.Description, &cat.Icon, &cat.Color,
            &parentID, &cat.IsActive, &cat.DisplayOrder, &cat.CreatedAt, &cat.UpdatedAt)
        if err != nil {
            continue
        }

        categoryMap := gin.H{
            "id":           cat.ID,
            "name":         cat.Name,
            "slug":         cat.Slug,
            "description":  cat.Description,
            "icon":         cat.Icon,
            "color":        cat.Color,
            "isActive":     cat.IsActive,
            "displayOrder": cat.DisplayOrder,
            "createdAt":    cat.CreatedAt,
            "updatedAt":    cat.UpdatedAt,
        }

        if parentID.Valid {
            categoryMap["parentId"] = parentID.String
        }

        categories = append(categories, categoryMap)
    }

    c.JSON(http.StatusOK, gin.H{"categories": categories})
}

// GetCategory retrieves a single category by slug with its events
func GetCategory(c *gin.Context) {
    slug := c.Param("slug")

    var cat models.Category
    var parentID sql.NullString
    err := db.DB.QueryRow(`
        SELECT id, name, slug, description, icon, color, parent_id, is_active, display_order, created_at, updated_at
        FROM categories
        WHERE slug = $1 AND is_active = true`,
        slug).Scan(&cat.ID, &cat.Name, &cat.Slug, &cat.Description, &cat.Icon, &cat.Color,
        &parentID, &cat.IsActive, &cat.DisplayOrder, &cat.CreatedAt, &cat.UpdatedAt)

    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Category not found"})
        return
    }

    // Get events in this category
    events, _ := getEventsByCategory(cat.ID)

    result := gin.H{
        "id":           cat.ID,
        "name":         cat.Name,
        "slug":         cat.Slug,
        "description":  cat.Description,
        "icon":         cat.Icon,
        "color":        cat.Color,
        "isActive":     cat.IsActive,
        "displayOrder": cat.DisplayOrder,
        "createdAt":    cat.CreatedAt,
        "updatedAt":    cat.UpdatedAt,
        "events":       events,
    }

    if parentID.Valid {
        result["parentId"] = parentID.String
    }

    c.JSON(http.StatusOK, result)
}

// CreateCategory creates a new category
func CreateCategory(c *gin.Context) {
    var req CreateCategoryRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    // Generate slug from name
    slug := strings.ToLower(strings.ReplaceAll(req.Name, " ", "-"))

    categoryID := uuid.New()
    _, err := db.DB.Exec(`
        INSERT INTO categories (id, name, slug, description, icon, color, parent_id, display_order)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        categoryID, req.Name, slug, req.Description, req.Icon, req.Color, req.ParentID, req.DisplayOrder)

    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create category"})
        return
    }

    c.JSON(http.StatusCreated, gin.H{
        "id":      categoryID,
        "slug":    slug,
        "message": "Category created successfully",
    })
}

// UpdateCategory updates an existing category
func UpdateCategory(c *gin.Context) {
    id := c.Param("id")
    var req CreateCategoryRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    _, err := db.DB.Exec(`
        UPDATE categories 
        SET name = $1, description = $2, icon = $3, color = $4, parent_id = $5, display_order = $6, updated_at = NOW()
        WHERE id = $7`,
        req.Name, req.Description, req.Icon, req.Color, req.ParentID, req.DisplayOrder, id)

    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update category"})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "Category updated successfully"})
}

// DeleteCategory deletes a category
func DeleteCategory(c *gin.Context) {
    id := c.Param("id")

    // Check if category has events
    var eventCount int
    db.DB.QueryRow("SELECT COUNT(*) FROM events WHERE category = (SELECT name FROM categories WHERE id = $1)", id).Scan(&eventCount)

    if eventCount > 0 {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Cannot delete category with associated events"})
        return
    }

    _, err := db.DB.Exec("DELETE FROM categories WHERE id = $1", id)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete category"})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "Category deleted successfully"})
}

// getEventsByCategory retrieves upcoming events for a category
func getEventsByCategory(categoryID uuid.UUID) ([]gin.H, error) {
    rows, err := db.DB.Query(`
        SELECT id, title, image_url, start_time, location, price
        FROM events
        WHERE category = (SELECT name FROM categories WHERE id = $1)
        AND status = 'published'
        AND start_time > NOW()
        ORDER BY start_time ASC
        LIMIT 10`,
        categoryID)
    if err != nil {
        return nil, err
    }
    defer rows.Close()

    var events []gin.H
    for rows.Next() {
        var id uuid.UUID
        var title, imageURL, location string
        var startTime time.Time
        var price sql.NullFloat64

        rows.Scan(&id, &title, &imageURL, &startTime, &location, &price)

        events = append(events, gin.H{
            "id":        id,
            "title":     title,
            "imageUrl":  imageURL,
            "startTime": startTime,
            "location":  location,
            "price":     price.Float64,
        })
    }

    return events, nil
}