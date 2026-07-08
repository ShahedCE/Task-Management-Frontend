'use client';

import React from 'react';
import { Annotation } from '@/types';
import { Trash2, BoxSelect } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface AnnotationSidebarProps {
  annotations: Annotation[];
  hoveredId: number | null;
  onHover: (id: number | null) => void;
  onDelete: (id: number) => void;
}

// 8 pleasing distinct accent colors
export const ANNOTATION_COLORS = [
  '#f43f5e', // rose
  '#8b5cf6', // violet
  '#14b8a6', // teal
  '#f59e0b', // amber
  '#3b82f6', // blue
  '#ec4899', // pink
  '#84cc16', // lime
  '#6366f1', // indigo
];

export default function AnnotationSidebar({ annotations, hoveredId, onHover, onDelete }: AnnotationSidebarProps) {
  return (
    <div className="w-72 flex-shrink-0 bg-white/60 backdrop-blur-xl border-l border-slate-200/60 flex flex-col h-full shadow-[-4px_0_24px_rgba(0,0,0,0.02)]">
      <div className="p-4 border-b border-slate-200/60 bg-white/40">
        <h2 className="font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
          <BoxSelect className="w-5 h-5 text-electric-violet" />
          Annotations
        </h2>
        <p className="text-xs font-semibold text-slate-400 mt-1 uppercase tracking-wider">
          {annotations.length} region{annotations.length !== 1 ? 's' : ''} identified
        </p>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 flex flex-col gap-2">
        <AnimatePresence>
          {annotations.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center text-slate-400 h-32 text-center"
            >
              <p className="text-sm font-semibold">No annotations yet</p>
              <p className="text-xs mt-1 max-w-[200px]">Draw polygons on the canvas to annotate regions.</p>
            </motion.div>
          )}

          {annotations.map((ann, index) => {
            const color = ANNOTATION_COLORS[index % ANNOTATION_COLORS.length];
            const isHovered = hoveredId === ann.id;
            
            return (
              <motion.div
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                key={ann.id}
                onMouseEnter={() => onHover(ann.id)}
                onMouseLeave={() => onHover(null)}
                className={cn(
                  "flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer",
                  isHovered ? "bg-white shadow-md border-slate-200" : "bg-white/50 border-slate-100 hover:bg-white hover:border-slate-200"
                )}
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="w-3 h-3 rounded-full shadow-sm"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-sm font-bold text-slate-700">
                    {ann.label}
                  </span>
                </div>
                
                <button 
                  onClick={() => onDelete(ann.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
