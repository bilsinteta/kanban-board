package controllers

import (
	"kanban-backend/config"
	"kanban-backend/models"

	"github.com/gofiber/fiber/v2"
)

// Get All Columns (with tasks)
func GetColumns(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)

	var columns []models.Column

	// Get columns ordered by position
	if err := config.DB.Order("position ASC").Find(&columns).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to fetch columns"})
	}

	// Get tasks for each column (only user's tasks)
	for i := range columns {
		var tasks []models.Task
		config.DB.Where("column_id = ? AND user_id = ?", columns[i].ID, userID).
			Preload("Tags").
			Order("position ASC").
			Find(&tasks)

		columns[i].Tasks = tasks
	}

	return c.JSON(fiber.Map{
		"columns": columns,
	})
}
