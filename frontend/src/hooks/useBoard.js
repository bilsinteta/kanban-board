import { useState, useEffect, useCallback } from 'react';
import { taskService } from '../api/taskService';

export const useBoard = () => {
    const [columns, setColumns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch Columns
    const fetchColumns = useCallback(async () => {
        try {
            setLoading(true);
            const data = await taskService.getColumns();
            setColumns(data);
            setError(null);
        } catch (err) {
            console.error('Error fetching columns:', err);
            setError('Failed to load board');
        } finally {
            setLoading(false);
        }
    }, []);

    // Initial Load
    useEffect(() => {
        fetchColumns();
    }, [fetchColumns]);

    // Create or Update Task
    const createOrUpdateTask = async (formData, editingTask) => {
        try {
            if (editingTask) {
                await taskService.update(editingTask.id, formData);
            } else {
                await taskService.create(formData);
            }
            fetchColumns();
            return { success: true };
        } catch (err) {
            return {
                success: false,
                error: err.response?.data?.error || 'Operation failed'
            };
        }
    };

    // Delete Task
    const deleteTask = async (id) => {
        try {
            await taskService.delete(id);
            fetchColumns();
            return { success: true };
        } catch (err) {
            return {
                success: false,
                error: err.response?.data?.error || 'Failed to delete task'
            };
        }
    };

    // Drag and Drop Logic
    const moveTask = async (result, searchQuery, filterPriority) => {
        const { source, destination, draggableId } = result;

        // Validation Checks
        if (!destination) return;
        if (
            source.droppableId === destination.droppableId &&
            source.index === destination.index
        ) return;
        if (searchQuery || filterPriority !== 'all') return;

        const sourceColumnId = parseInt(source.droppableId);
        const destColumnId = parseInt(destination.droppableId);
        const taskId = parseInt(draggableId);

        // Optimistic Update
        const newColumns = columns.map(col => ({
            ...col,
            tasks: [...(col.tasks || [])]
        }));

        const sourceColumn = newColumns.find((col) => col.id === sourceColumnId);
        const destColumn = newColumns.find((col) => col.id === destColumnId);

        if (!sourceColumn || !destColumn) return;
        if (!sourceColumn.tasks[source.index]) return;

        const [movedTask] = sourceColumn.tasks.splice(source.index, 1);
        movedTask.column_id = destColumnId;
        destColumn.tasks.splice(destination.index, 0, movedTask);

        setColumns(newColumns);

        // Backend Update
        try {
            await taskService.moveTask(taskId, {
                column_id: destColumnId,
                position: destination.index,
            });
        } catch (err) {
            console.error("Move failed", err);
            setError('Failed to move task. Reverting...');
            fetchColumns(); // Revert on failure
        }
    };

    return {
        columns,
        loading,
        error,
        fetchColumns,
        createOrUpdateTask,
        deleteTask,
        moveTask
    };
};
