'use client';

import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task } from '@/types';
import { motion } from 'framer-motion';
import { Calendar, Tag } from 'lucide-react';
import { format } from 'date-fns';

interface TaskCardProps {
  task: Task;
  onClick: (task: Task) => void;
}

export default function TaskCard({ task, onClick }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id.toString(), data: { type: 'Task', task } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const priorityColors = {
    low: 'bg-slate-100 text-slate-600 border-slate-200',
    medium: 'bg-orange-50 text-orange-600 border-orange-200',
    high: 'bg-rose-50 text-rose-600 border-rose-200',
  };

  if (isDragging) {
    return (
      <div 
        ref={setNodeRef} 
        style={style} 
        className="h-32 glass-card rounded-2xl opacity-40 border-2 border-electric-violet/30 border-dashed"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onClick(task)}
      className="glass-card rounded-2xl p-5 cursor-grab active:cursor-grabbing hover:-translate-y-1 hover:shadow-lg transition-all duration-200 border-white/60 group"
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-bold text-slate-800 line-clamp-2 leading-tight group-hover:text-electric-violet transition-colors">{task.title}</h3>
        <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${priorityColors[task.priority]}`}>
          {task.priority}
        </span>
      </div>
      
      {task.description && (
        <p className="text-sm text-slate-500 line-clamp-2 mb-4 leading-snug">{task.description}</p>
      )}

      <div className="flex flex-wrap gap-2 mb-3">
        {task.tags.map(tag => (
          <span key={tag} className="flex items-center gap-1 px-2 py-1 bg-slate-100 text-slate-600 rounded-md text-[10px] font-semibold border border-slate-200">
            <Tag className="w-3 h-3" />
            {tag}
          </span>
        ))}
      </div>

      <div className="flex items-center text-xs font-semibold text-slate-400 mt-auto pt-3 border-t border-slate-100">
        <Calendar className="w-3.5 h-3.5 mr-1" />
        Due {format(new Date(task.due_date), 'MMM d')}
      </div>
    </div>
  );
}
