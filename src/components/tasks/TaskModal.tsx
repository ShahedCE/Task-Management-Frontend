'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Task } from '@/types';
import api from '@/lib/api';
import { toast } from 'sonner';
import { X, Trash2, Save, Loader2, ListTodo, AlertCircle } from 'lucide-react';

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']),
  tags: z.string().optional(),
});

type TaskFormData = z.infer<typeof taskSchema>;

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  task?: Task;
  initialColumn: string;
  selectedDate: string;
  onSuccess: () => void;
}

export default function TaskModal({ isOpen, onClose, task, initialColumn, selectedDate, onSuccess }: TaskModalProps) {
  const isEditing = !!task;

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      priority: 'medium',
      tags: '',
    }
  });

  useEffect(() => {
    if (isOpen) {
      if (task) {
        reset({
          title: task.title,
          description: task.description || '',
          priority: task.priority,
          tags: task.tags ? task.tags.join(', ') : '',
        });
      } else {
        reset({
          title: '',
          description: '',
          priority: 'medium',
          tags: '',
        });
      }
    }
  }, [isOpen, task, reset]);

  const onSubmit = async (data: TaskFormData) => {
    const payload = {
      ...data,
      status: task ? task.status : initialColumn,
      due_date: task ? task.due_date : selectedDate,
      tags: data.tags ? data.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    };

    try {
      if (isEditing && task) {
        await api.put(`/tasks/${task.id}/`, payload);
        toast.success('Task updated successfully');
      } else {
        await api.post('/tasks/', payload);
        toast.success('Task created successfully');
      }
      onSuccess();
    } catch (e) {
      console.error(e);
      toast.error(isEditing ? 'Failed to update task' : 'Failed to create task');
    }
  };

  const handleDelete = async () => {
    if (!task) return;
    if (confirm('Are you sure you want to delete this task?')) {
      try {
        await api.delete(`/tasks/${task.id}/`);
        toast.success('Task deleted');
        onSuccess();
      } catch (e) {
        toast.error('Failed to delete task');
      }
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm"
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg glass-card rounded-[2rem] p-8 shadow-2xl border border-white"
        >
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 bg-slate-100 text-slate-500 hover:text-slate-900 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-electric-violet/10 flex items-center justify-center text-electric-violet">
              <ListTodo className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">
              {isEditing ? 'Edit Task' : 'New Task'}
            </h2>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Task Title</label>
              <input 
                {...register('title')}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/50 focus:outline-none focus:border-electric-violet/50 focus:ring-4 focus:ring-electric-violet/10 transition-all font-medium text-slate-900"
                placeholder="What needs to be done?"
              />
              {errors.title && (
                <p className="flex items-center gap-1 text-xs font-semibold text-rose-500 mt-2 ml-1">
                  <AlertCircle className="w-3 h-3" /> {errors.title.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Description <span className="text-slate-300 normal-case font-normal">(Optional)</span></label>
              <textarea 
                {...register('description')}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/50 focus:outline-none focus:border-electric-violet/50 focus:ring-4 focus:ring-electric-violet/10 transition-all text-sm font-medium text-slate-700 min-h-[100px] resize-none"
                placeholder="Add more details..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Priority</label>
                <select 
                  {...register('priority')}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/50 focus:outline-none focus:border-electric-violet/50 focus:ring-4 focus:ring-electric-violet/10 transition-all text-sm font-bold text-slate-700 appearance-none cursor-pointer"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Tags</label>
                <input 
                  {...register('tags')}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/50 focus:outline-none focus:border-electric-violet/50 focus:ring-4 focus:ring-electric-violet/10 transition-all text-sm font-medium text-slate-700"
                  placeholder="e.g. bug, ui, urgent"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-6 mt-6 border-t border-slate-100">
              {isEditing ? (
                <button 
                  type="button"
                  onClick={handleDelete}
                  className="p-3 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors font-semibold flex items-center gap-2"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              ) : <div></div>}
              
              <div className="flex gap-3">
                <button 
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-3 bg-electric-violet text-white rounded-xl font-bold flex items-center gap-2 transition-colors disabled:opacity-70 shadow-md shadow-electric-violet/20"
                >
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                  {isEditing ? 'Save Changes' : 'Create Task'}
                </motion.button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
