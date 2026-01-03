package models

import (
	"time"

	"gorm.io/gorm"
)

type Task struct {
	ID          uint           `gorm:"primaryKey" json:"id"`
	Title       string         `gorm:"type:varchar(200);not null" json:"title"`
	Description string         `gorm:"type:text" json:"description"`
	ColumnID    uint           `gorm:"not null" json:"column_id"`
	UserID      uint           `gorm:"not null" json:"user_id"`
	Position    int            `gorm:"not null" json:"position"` // untuk urutan dalam kolom
	Priority    string         `gorm:"type:enum('low','medium','high');default:'medium'" json:"priority"`
	DueDate     *time.Time     `json:"due_date,omitempty"`
	IsLocked    bool           `gorm:"default:false" json:"is_locked"` // Task yang Done tidak bisa diedit
	Tags        []Tag          `json:"tags" gorm:"many2many:task_tags;"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`

	// Relations
	Column Column `gorm:"foreignKey:ColumnID" json:"column,omitempty"`
	User   User   `gorm:"foreignKey:UserID" json:"user,omitempty"`
}
