package models

import (
	"time"

	"gorm.io/gorm"
)

type Column struct {
	ID        uint           `gorm:"primaryKey" json:"id"`
	Name      string         `gorm:"type:varchar(100);not null" json:"name"`
	Slug      string         `gorm:"type:varchar(50);unique;not null" json:"slug"` // todo, in_progress, done
	Color     string         `gorm:"type:varchar(20);default:'#3b82f6'" json:"color"`
	Position  int            `gorm:"not null" json:"position"` // untuk urutan kolom
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
	
	// Relations
	Tasks []Task `gorm:"foreignKey:ColumnID" json:"tasks,omitempty"`
}