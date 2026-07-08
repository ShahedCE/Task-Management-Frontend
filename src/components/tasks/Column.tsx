'use client';

import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Task } from '@/types';
import TaskCard from './TaskCard';
import { Plus, Inbox } from 'lucide-react';
import { motion } from 'framer-motion';

interface ColumnProps {
  id: string;
  title: string;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onAddTask: () => void;
}

export default function Column({ id, title, tasks, onTaskClick, onAddTask }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: id,
    data: { type: 'Column' }
  });

  return (
    <div className="flex flex-col h-full bg-slate-50/50 rounded-[2rem] border border-slate-200/60 overflow-hidden shadow-inner backdrop-blur-xl">
      <div className="p-5 flex items-center justify-between border-b border-slate-200/60 bg-white/40">
        <div className="flex items-center gap-3">
          <h2 className="font-extrabold text-slate-800 tracking-tight">{title}</h2>
          <span className="bg-white text-slate-500 text-xs font-bold px-2 py-0.5 rounded-full shadow-sm border border-slate-100">
            {tasks.length}
          </span>
        </div>
        <button 
          onClick={onAddTask}
          className="w-8 h-8 rounded-xl bg-white text-slate-500 hover:text-electric-violet hover:shadow-md border border-slate-100 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div 
        ref={setNodeRef} 
        className={`flex-1 p-4 overflow-y-auto custom-scrollbar flex flex-col gap-4 transition-colors ${isOver ? 'bg-electric-violet/5' : ''}`}
      >
        <SortableContext items={tasks.map(t => t.id.toString())} strategy={verticalListSortingStrategy}>
          {tasks.map(task => (
            <TaskCard key={task.id} task={task} onClick={onTaskClick} />
          ))}
        </SortableContext>
        
        {tasks.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="flex-1 flex flex-col items-center justify-center text-slate-400 mt-10"
          >
            <div className="w-20 h-20 bg-white rounded-3xl shadow-sm border border-slate-100 flex items-center justify-center mb-4">
              <Inbox className="w-10 h-10 text-slate-300" />
            </div>
            <p className="font-semibold text-sm">No tasks here</p>
            <p className="text-xs mt-1 text-slate-400 max-w-[200px] text-center">
              Drag tasks into this column or click + to add one.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
