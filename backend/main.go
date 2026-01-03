package main

import (
	"kanban-backend/config"
	"kanban-backend/models"
	"kanban-backend/routes"
	"log"
	"os"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/joho/godotenv"
)

func main() {
	// Load .env
	if err := godotenv.Load(); err != nil {
		log.Println("Warning: .env file not found")
	}

	// Connect DB
	config.ConnectDB()

	// Auto Migrate
	if err := config.DB.AutoMigrate(
		&models.User{},
		&models.Column{},
		&models.Task{},
		&models.Tag{},
	); err != nil {
		log.Fatal("Failed to migrate database:", err)
	}
	log.Println("✅ Database migrated successfully!")

	// Seed default columns
	seedColumns()

	// Initialize Fiber
	app := fiber.New(fiber.Config{
		ErrorHandler: func(c *fiber.Ctx, err error) error {
			return c.Status(500).JSON(fiber.Map{
				"error": err.Error(),
			})
		},
	})

	// Middleware
	app.Use(logger.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins: "*",
		AllowHeaders: "Origin, Content-Type, Accept, Authorization",
	}))

	// Setup routes
	routes.SetupRoutes(app)

	// Health check
	app.Get("/", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"message": "Kanban Board API is running!",
			"version": "1.0.0",
		})
	})

	// Start server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8082"
	}

	log.Printf("🚀 Server running on http://localhost:%s", port)
	if err := app.Listen(":" + port); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}

func seedColumns() {
	var count int64
	config.DB.Model(&models.Column{}).Count(&count)

	if count == 0 {
		defaultColumns := []models.Column{
			{Name: "To Do", Slug: "todo", Color: "#3b82f6", Position: 1},
			{Name: "In Progress", Slug: "in_progress", Color: "#f59e0b", Position: 2},
			{Name: "Done", Slug: "done", Color: "#10b981", Position: 3},
		}

		config.DB.Create(&defaultColumns)
		log.Println("✅ Default columns seeded successfully!")
	}
}
