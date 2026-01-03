package controllers

import (
	"kanban-backend/config"
	"kanban-backend/models"
	"math/rand"
	"time"

	"github.com/gofiber/fiber/v2"
)

type TaskRequest struct {
	Title       string   `json:"title"`
	Description string   `json:"description"`
	Priority    string   `json:"priority"`
	DueDate     string   `json:"due_date"`
	ColumnID    uint     `json:"column_id"`
	Tags        []string `json:"tags"` // Array of tag names
}

type MoveTaskRequest struct {
	ColumnID uint `json:"column_id"`
	Position int  `json:"position"`
}

// Helper to resolve tags
func resolveTags(tagNames []string) []models.Tag {
	var tags []models.Tag
	colors := []string{"bg-red-100 text-red-700", "bg-blue-100 text-blue-700", "bg-green-100 text-green-700", "bg-yellow-100 text-yellow-700", "bg-purple-100 text-purple-700", "bg-pink-100 text-pink-700", "bg-indigo-100 text-indigo-700"}

	for _, name := range tagNames {
		var tag models.Tag
		// Find existing tag by name
		if err := config.DB.Where("name = ?", name).First(&tag).Error; err != nil {
			// If not found, create new one with random color
			tag = models.Tag{
				Name:  name,
				Color: colors[rand.Intn(len(colors))],
			}
			config.DB.Create(&tag)
		}
		tags = append(tags, tag)
	}
	return tags
}

// Get All Tasks
func GetTasks(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)

	var tasks []models.Task
	if err := config.DB.Where("user_id = ?", userID).
		Preload("Column").
		Preload("Tags").
		Order("position ASC").
		Find(&tasks).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to fetch tasks"})
	}

	return c.JSON(fiber.Map{
		"tasks": tasks,
	})
}

// Create Task
func CreateTask(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)

	req := new(TaskRequest)
	if err := c.BodyParser(req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request"})
	}

	if req.Title == "" {
		return c.Status(400).JSON(fiber.Map{"error": "Title is required"})
	}

	// Get "To Do" column (slug: todo) as fallback
	var todoColumn models.Column
	if err := config.DB.Where("slug = ?", "todo").First(&todoColumn).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Default column not found"})
	}

	// Determine Column ID
	targetColumnID := todoColumn.ID
	if req.ColumnID != 0 {
		targetColumnID = req.ColumnID
	}

	// Get next position in target column
	var maxPosition int
	config.DB.Model(&models.Task{}).
		Where("column_id = ? AND user_id = ?", targetColumnID, userID).
		Select("COALESCE(MAX(position), -1) + 1").
		Scan(&maxPosition)

	// Parse due date if provided
	var dueDate *time.Time
	if req.DueDate != "" {
		parsedDate, err := time.Parse("2006-01-02", req.DueDate)
		if err == nil {
			dueDate = &parsedDate
		}
	}

	tags := resolveTags(req.Tags)

	task := models.Task{
		Title:       req.Title,
		Description: req.Description,
		ColumnID:    targetColumnID,
		UserID:      userID,
		Position:    maxPosition,
		Priority:    req.Priority,
		DueDate:     dueDate,
		IsLocked:    false,
		Tags:        tags,
	}

	if err := config.DB.Create(&task).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to create task"})
	}

	// Load relations
	config.DB.Preload("Column").Preload("Tags").First(&task, task.ID)

	return c.Status(201).JSON(fiber.Map{
		"message": "Task created successfully",
		"task":    task,
	})
}

// Update Task
func UpdateTask(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)
	id := c.Params("id")

	var task models.Task
	if err := config.DB.Where("id = ? AND user_id = ?", id, userID).Preload("Tags").First(&task).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Task not found"})
	}

	req := new(TaskRequest)
	if err := c.BodyParser(req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request"})
	}

	if req.Title != "" {
		task.Title = req.Title
	}
	if req.Description != "" {
		task.Description = req.Description
	}
	if req.Priority != "" {
		task.Priority = req.Priority
	}
	if req.DueDate != "" {
		parsedDate, err := time.Parse("2006-01-02", req.DueDate)
		if err == nil {
			task.DueDate = &parsedDate
		}
	}

	// Update Tags: Replace old tags with new ones
	if req.Tags != nil {
		newTags := resolveTags(req.Tags)
		if err := config.DB.Model(&task).Association("Tags").Replace(newTags); err != nil {
			// log error
		}
	}

	if err := config.DB.Save(&task).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to update task"})
	}

	config.DB.Preload("Column").Preload("Tags").First(&task, task.ID)

	return c.JSON(fiber.Map{
		"message": "Task updated successfully",
		"task":    task,
	})
}

// Move Task (Change Column/Status)
func MoveTask(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)
	id := c.Params("id")

	var task models.Task
	if err := config.DB.Where("id = ? AND user_id = ?", id, userID).First(&task).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Task not found"})
	}

	req := new(MoveTaskRequest)
	if err := c.BodyParser(req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request"})
	}

	// Verify target column exists
	var targetColumn models.Column
	if err := config.DB.First(&targetColumn, req.ColumnID).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Target column not found"})
	}

	// Update task
	task.ColumnID = req.ColumnID
	task.Position = req.Position

	if err := config.DB.Save(&task).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to move task"})
	}

	config.DB.Preload("Column").Preload("Tags").First(&task, task.ID)

	return c.JSON(fiber.Map{
		"message": "Task moved successfully",
		"task":    task,
	})
}

// Delete Task
func DeleteTask(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)
	id := c.Params("id")

	var task models.Task
	if err := config.DB.Where("id = ? AND user_id = ?", id, userID).First(&task).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Task not found"})
	}

	// Remove associations first (GORM handles this but safer to be explicit if needed, though Cascade Delete is standard)
	config.DB.Model(&task).Association("Tags").Clear()

	if err := config.DB.Delete(&task).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to delete task"})
	}

	return c.JSON(fiber.Map{
		"message": "Task deleted successfully",
	})
}
