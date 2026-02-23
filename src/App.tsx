import { useEffect, useState, FormEvent } from 'react';
import { Toaster, toast } from 'sonner';
import { Plus, Calendar, ListTodo } from 'lucide-react';
import { Task } from './types';
import { TaskList } from './components/TaskList';
import { ThemeToggle } from './components/ThemeToggle';
import { cn } from './lib/utils';
import { isToday, isTomorrow, differenceInDays } from 'date-fns';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('tasks');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskDeadline, setNewTaskDeadline] = useState('');

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Check for reminders on mount
  useEffect(() => {
    const checkReminders = () => {
      const today = new Date();
      tasks.forEach(task => {
        if (!task.completed && task.deadline) {
          const deadline = new Date(task.deadline);
          if (isToday(deadline)) {
             // Simple check to avoid spamming toast on every reload in a real app you might track 'notified' state
             // For this demo, we'll just show it.
             // To be less annoying, maybe we only show if it hasn't been shown this session?
             // But for simplicity:
             // toast(`Task due today: ${task.text}`);
          }
        }
      });
      
      // Let's count urgent tasks
      const urgentCount = tasks.filter(t => !t.completed && t.deadline && (isToday(new Date(t.deadline)) || isTomorrow(new Date(t.deadline)))).length;
      if (urgentCount > 0) {
        toast.info(`You have ${urgentCount} tasks due soon!`, {
          description: "Check your list to stay on track.",
          duration: 5000,
        });
      }
    };
    
    // Small delay to ensure UI is ready
    const timer = setTimeout(checkReminders, 1000);
    return () => clearTimeout(timer);
  }, []); // Run once on mount

  const addTask = (e: FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;

    const newTask: Task = {
      id: crypto.randomUUID(),
      text: newTaskText.trim(),
      completed: false,
      deadline: newTaskDeadline || undefined,
      createdAt: Date.now(),
    };

    setTasks((prev) => [newTask, ...prev]);
    setNewTaskText('');
    setNewTaskDeadline('');
    toast.success('Task added successfully');
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
    toast.error('Task deleted');
  };

  const editTask = (id: string, newText: string, newDeadline?: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? { ...task, text: newText, deadline: newDeadline }
          : task
      )
    );
    toast.success('Task updated');
  };

  const reorderTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
  };

  const stats = {
    total: tasks.length,
    completed: tasks.filter((t) => t.completed).length,
    pending: tasks.filter((t) => !t.completed).length,
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors duration-300 font-sans text-gray-900 dark:text-gray-100">
      <Toaster position="top-right" richColors />
      
      <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
        <div className="text-center mb-4">
          <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">To-do list Made by Om Mali</p>
        </div>
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-600/20">
              <ListTodo className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">TaskMaster</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">Stay organized, get things done.</p>
            </div>
          </div>
          <ThemeToggle />
        </header>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{stats.total}</div>
            <div className="text-xs text-gray-500 uppercase tracking-wider font-medium">Total</div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.completed}</div>
            <div className="text-xs text-gray-500 uppercase tracking-wider font-medium">Done</div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">{stats.pending}</div>
            <div className="text-xs text-gray-500 uppercase tracking-wider font-medium">Pending</div>
          </div>
        </div>

        {/* Add Task Form */}
        <form onSubmit={addTask} className="mb-8 bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <label htmlFor="task" className="sr-only">Task Description</label>
              <input
                id="task"
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                placeholder="What needs to be done?"
                className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white transition-all"
              />
            </div>
            <div className="sm:w-48 relative">
              <label htmlFor="deadline" className="sr-only">Deadline</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  id="deadline"
                  type="date"
                  value={newTaskDeadline}
                  onChange={(e) => setNewTaskDeadline(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white transition-all text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={!newTaskText.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20"
            >
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">Add</span>
            </button>
          </div>
        </form>

        {/* Task List */}
        <TaskList
          tasks={tasks}
          onReorder={reorderTasks}
          onToggle={toggleTask}
          onDelete={deleteTask}
          onEdit={editTask}
        />
      </div>
    </div>
  );
}
