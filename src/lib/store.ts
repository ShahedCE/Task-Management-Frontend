import { create } from 'zustand';
import { format } from 'date-fns';
import { Task } from '@/types';

interface TaskStore {
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  updateTaskLocally: (id: number, updates: Partial<Task>) => void;
}

export const useTaskStore = create<TaskStore>((set) => ({
  selectedDate: format(new Date(), 'yyyy-MM-dd'),
  setSelectedDate: (date) => set({ selectedDate: date }),
  tasks: [],
  setTasks: (tasks) => set({ tasks }),
  updateTaskLocally: (id, updates) => set((state) => ({
    tasks: state.tasks.map(t => t.id === id ? { ...t, ...updates } : t)
  })),
}));
