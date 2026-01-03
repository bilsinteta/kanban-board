package routes

import (
	"kanban-backend/controllers"
	"kanban-backend/middleware"

	"github.com/gofiber/fiber/v2"
)

func SetupRoutes(app *fiber.App) {
	api := app.Group("/api")

	// Auth Routes
	auth := api.Group("/auth")
	auth.Post("/register", controllers.Register)
	auth.Post("/login", controllers.Login)

	// Protected Routes
	protected := api.Group("/", middleware.AuthRequired)

	// Columns
	protected.Get("/columns", controllers.GetColumns)

	// Tasks
	tasks := protected.Group("/tasks")
	tasks.Get("/", controllers.GetTasks)
	tasks.Post("/", controllers.CreateTask)
	tasks.Put("/:id", controllers.UpdateTask)
	tasks.Patch("/:id/move", controllers.MoveTask) // Endpoint khusus untuk pindah kolom
	tasks.Delete("/:id", controllers.DeleteTask)
}