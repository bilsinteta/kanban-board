import { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import { useBoard } from '../hooks/useBoard';
import { FiPlus, FiSearch, FiFilter } from 'react-icons/fi';

const KanbanBoard = () => {
  const {
    columns,
    loading,
    error, // Can be used for toast notifications
    createOrUpdateTask,
    deleteTask,
    moveTask
  } = useBoard();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [initialColumnId, setInitialColumnId] = useState(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState('all');

  const handleTaskSubmit = async (formData) => {
    const result = await createOrUpdateTask(formData, editingTask);
    if (result.success) {
      setModalOpen(false);
      setEditingTask(null);
      setInitialColumnId(null);
    } else {
      alert(result.error);
    }
  };

  const handleTaskDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      const result = await deleteTask(id);
      if (!result.success) {
        alert(result.error);
      }
    }
  };

  const handleDragEnd = (result) => {
    moveTask(result, searchQuery, filterPriority);
  };

  const filteredColumns = columns.map(col => {
    const tasks = col.tasks || [];
    const filteredTasks = tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
      return matchesSearch && matchesPriority;
    });
    return { ...col, tasks: filteredTasks };
  });

  const isFiltering = searchQuery !== '' || filterPriority !== 'all';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <main className="flex-1 overflow-x-auto">
        <div className="h-full flex flex-col p-6 min-w-fit">

          {/* Header & Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Project Board</h2>

            <div className="flex items-center gap-3">
              <div className="relative group">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500" />
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64 shadow-sm"
                />
              </div>

              <div className="relative">
                <FiFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <select
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                  className="pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm appearance-none cursor-pointer"
                >
                  <option value="all">All Priorities</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>

              <button
                onClick={() => {
                  setEditingTask(null);
                  setInitialColumnId(null);
                  setModalOpen(true);
                }}
                className="btn-primary flex items-center gap-2 ml-2"
              >
                <FiPlus size={16} />
                <span className="hidden sm:inline">New Task</span>
              </button>
            </div>
          </div>

          <DragDropContext onDragEnd={handleDragEnd}>
            <div className="flex gap-6 h-full items-start">
              {filteredColumns.map((column) => (
                <div
                  key={column.id}
                  className="w-80 flex-shrink-0 bg-gray-100 rounded-lg p-3 border border-gray-200 flex flex-col"
                >
                  <div className="flex items-center justify-between mb-3 px-1">
                    <h3 className="font-semibold text-gray-700 text-sm flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: column.color }}
                      ></span>
                      {column.name}
                    </h3>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 text-xs font-medium bg-gray-200 px-2 py-0.5 rounded-full">
                        {column.tasks?.length || 0}
                      </span>
                      {!isFiltering && (
                        <button
                          onClick={() => {
                            setEditingTask(null);
                            setInitialColumnId(column.id);
                            setModalOpen(true);
                          }}
                          className="text-gray-400 hover:text-blue-600 transition-colors p-1 rounded-md hover:bg-white"
                          title="Add Task to this Column"
                        >
                          <FiPlus size={16} />
                        </button>
                      )}
                    </div>
                  </div>

                  <Droppable droppableId={column.id.toString()} isDropDisabled={isFiltering}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`min-h-[300px] flex-1 transition-colors rounded-md ${snapshot.isDraggingOver ? 'bg-blue-50 ring-2 ring-blue-300 ring-inset' : 'bg-transparent'
                          }`}
                      >
                        {column.tasks?.map((task, index) => (
                          <Draggable
                            key={task.id}
                            draggableId={task.id.toString()}
                            index={index}
                            isDragDisabled={isFiltering}
                          >
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                style={{
                                  ...provided.draggableProps.style,
                                  marginBottom: '12px',
                                  opacity: isFiltering ? 0.8 : 1
                                }}
                              >
                                <TaskCard
                                  task={task}
                                  isCompleted={column.name === 'Done'}
                                  onEdit={(task) => {
                                    setEditingTask(task);
                                    setModalOpen(true);
                                  }}
                                  onDelete={handleTaskDelete}
                                  isDragging={snapshot.isDragging}
                                />
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>

                  {!isFiltering && (
                    <button
                      onClick={() => {
                        setEditingTask(null);
                        setInitialColumnId(column.id);
                        setModalOpen(true);
                      }}
                      className="w-full mt-2 py-2 flex items-center justify-center gap-1 text-gray-500 hover:bg-gray-200 rounded-md text-sm transition-colors"
                    >
                      <FiPlus size={14} />
                      <span className="text-xs font-medium">Add Card</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </DragDropContext>
        </div>
      </main>

      <TaskModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
          setInitialColumnId(null);
        }}
        onSubmit={handleTaskSubmit}
        task={editingTask}
        initialColumnId={initialColumnId}
      />
    </div>
  );
};

export default KanbanBoard;