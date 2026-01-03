import axios from './axios';

export const taskService = {
  // Get all columns with tasks
  getColumns: async () => {
    const response = await axios.get('/columns');
    return response.data.columns;
  },

  // Get all tasks
  getAll: async () => {
    const response = await axios.get('/tasks');
    return response.data.tasks;
  },

  // Create task
  create: async (data) => {
    const response = await axios.post('/tasks', data);
    return response.data;
  },

  // Update task
  update: async (id, data) => {
    const response = await axios.put(`/tasks/${id}`, data);
    return response.data;
  },

  // Move task to different column
  moveTask: async (id, data) => {
    const response = await axios.patch(`/tasks/${id}/move`, data);
    return response.data;
  },

  // Delete task
  delete: async (id) => {
    const response = await axios.delete(`/tasks/${id}`);
    return response.data;
  },
};