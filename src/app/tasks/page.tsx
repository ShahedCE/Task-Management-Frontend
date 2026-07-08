'use client';

import React from 'react';
import DateSelector from '@/components/tasks/DateSelector';
import Board from '@/components/tasks/Board';

export default function TasksPage() {
  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 max-w-[1600px] mx-auto w-full relative z-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            Workflow Board
          </h1>
          <p className="text-slate-500 mt-2 font-medium">
            Manage your daily tasks with drag-and-drop simplicity.
          </p>
        </div>
        
        <div className="pb-1">
          <DateSelector />
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <Board />
      </div>
    </div>
  );
}
