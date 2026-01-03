import { FiEdit2, FiTrash2, FiClock, FiAlertCircle } from 'react-icons/fi';

// Force Tailwind to include these classes
const SAFELIST = [
  "bg-red-100 text-red-700",
  "bg-blue-100 text-blue-700",
  "bg-green-100 text-green-700",
  "bg-yellow-100 text-yellow-700",
  "bg-purple-100 text-purple-700",
  "bg-pink-100 text-pink-700",
  "bg-indigo-100 text-indigo-700"
];

const TaskCard = ({ task, onEdit, onDelete, isDragging, isCompleted }) => {
  const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
    });
  };

  const isOverdue = (dateString) => {
    if (!dateString || isCompleted) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dateString);
    return due < today;
  };

  const overdue = isOverdue(task.due_date);

  return (
    <div
      className={`bg-white mb-3 p-4 rounded-xl border shadow-sm hover:shadow-md transition-all duration-200 group relative ${isDragging ? 'rotate-2 shadow-xl ring-2 ring-blue-500 z-50' : ''
        } ${overdue ? 'border-red-500 bg-red-50/20' : 'border-slate-200'}`}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-slate-800 pr-2 leading-tight">
          {task.title}
        </h3>

        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 hover:bg-blue-50 rounded text-blue-600 transition-colors"
          >
            <FiEdit2 size={14} />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="p-1.5 hover:bg-red-50 rounded text-red-600 transition-colors"
          >
            <FiTrash2 size={14} />
          </button>
        </div>
      </div>

      {/* Description */}
      {task.description && (
        <p className="text-sm text-slate-500 mb-3 line-clamp-2">
          {task.description}
        </p>
      )}

      {/* Tags */}
      {task.tags && task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {task.tags.map((tag, index) => (
            <span
              key={index}
              className={`px-2 py-0.5 rounded-md text-[10px] font-medium ${tag.color || 'bg-gray-100 text-gray-700'}`}
            >
              {tag.name}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-1">
        {/* Priority Badge */}
        <span
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${task.priority === 'high' ? 'bg-red-100 text-red-600' :
            task.priority === 'medium' ? 'bg-amber-100 text-amber-600' :
              'bg-green-100 text-green-600'
            }`}
        >
          {task.priority || 'medium'}
        </span>

        {/* Due Date with Prominent Overdue Style */}
        {task.due_date && (
          <div className={`flex items-center gap-1.5 text-[11px] font-medium px-2 py-1 rounded-md ${overdue
            ? 'bg-red-100 text-red-700 border border-red-200'
            : 'text-slate-500 bg-slate-50'
            }`}>
            {overdue ? <FiAlertCircle size={14} /> : <FiClock size={12} />}
            <span>{formatDate(task.due_date)}</span>
            {overdue && <span className="font-bold uppercase text-[10px]">Late</span>}
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskCard;