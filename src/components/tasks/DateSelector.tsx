'use client';

import React from 'react';
import { useTaskStore } from '@/lib/store';
import { format, addDays, subDays } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';

export default function DateSelector() {
  const { selectedDate, setSelectedDate } = useTaskStore();
  const dateObj = new Date(selectedDate);

  const handlePrev = () => setSelectedDate(format(subDays(dateObj, 1), 'yyyy-MM-dd'));
  const handleNext = () => setSelectedDate(format(addDays(dateObj, 1), 'yyyy-MM-dd'));
  const handleToday = () => setSelectedDate(format(new Date(), 'yyyy-MM-dd'));

  const isToday = selectedDate === format(new Date(), 'yyyy-MM-dd');

  return (
    <div className="flex items-center gap-3">
      <div className="glass-panel rounded-full flex items-center p-1 shadow-sm border-white/60">
        <button 
          onClick={handlePrev} 
          className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-full transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        
        <div className="w-40 relative flex items-center justify-center overflow-hidden h-10">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div 
              key={selectedDate}
              initial={{ y: 20, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -20, opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="absolute text-center"
            >
              <div className="text-[10px] font-bold text-electric-violet uppercase tracking-widest leading-none mb-1">
                {format(dateObj, 'MMM yyyy')}
              </div>
              <div className="text-sm font-bold text-slate-800 leading-none">
                {format(dateObj, 'd, EEEE')}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <button 
          onClick={handleNext} 
          className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-full transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {!isToday && (
        <button 
          onClick={handleToday}
          className="glass-panel px-4 py-2.5 rounded-full text-xs font-bold text-slate-500 hover:text-electric-violet hover:bg-electric-violet/5 transition-colors border-white/60 flex items-center gap-2 shadow-sm"
        >
          <CalendarIcon className="w-4 h-4" />
          TODAY
        </button>
      )}
    </div>
  );
}
