'use client';

import React, { useState, useEffect } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable';
import { useTaskStore } from '@/lib/store';
import api from '@/lib/api';
import Column from './Column';
import TaskCard from './TaskCard';
import { Task } from '@/types';
import TaskModal from './TaskModal';
import { toast } from 'sonner';

const COLUMNS = [
  { id: 'todo', title: 'To Do' },
  { id: 'in_progress', title: 'In Progress' },
  { id: 'done', title: 'Done' }
];

export default function Board() {
  const { tasks, setTasks, selectedDate, updateTaskLocally } = useTaskStore();
  const [loading, setLoading] = useState(true);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [initialColumn, setInitialColumn] = useState<string>('todo');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    const fetchTasks = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/tasks/?date=${selectedDate}`);
        const data = res.data.results !== undefined ? res.data.results : res.data;
        setTasks(data);
      } catch (e) {
        console.error('Failed to fetch tasks', e);
        toast.error('Failed to load tasks');
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, [selectedDate, setTasks]);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find(t => t.id.toString() === active.id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    // We only support moving between columns or sorting. 
    // In a simple board, just updating status on DragEnd is often enough for the UI, 
    // but if we want optimistic visual moving during drag, we handle it here.
    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const activeTask = tasks.find(t => t.id.toString() === activeId);
    const overTask = tasks.find(t => t.id.toString() === overId);

    if (!activeTask) return;

    const overColumnId = overTask ? overTask.status : overId as string;

    if (activeTask.status !== overColumnId) {
      updateTaskLocally(activeTask.id, { status: overColumnId as any });
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const activeTask = tasks.find(t => t.id.toString() === activeId);
    const overTask = tasks.find(t => t.id.toString() === overId);

    if (!activeTask) return;

    const newStatus = overTask ? overTask.status : overId as string;
    
    // Sort tasks logically
    let newTasks = [...tasks];
    
    // If moving to a different status (column changed)
    if (activeTask.status !== newStatus) {
      activeTask.status = newStatus as any;
    }

    // Determine the index to move to
    const activeIndex = newTasks.findIndex(t => t.id === activeTask.id);
    let overIndex = -1;
    
    if (overTask) {
      overIndex = newTasks.findIndex(t => t.id === overTask.id);
    } else {
      // If dropping on empty column, just put it at the end of that column
      const columnTasks = newTasks.filter(t => t.status === newStatus);
      if (columnTasks.length > 0) {
        const lastTaskInCol = columnTasks[columnTasks.length - 1];
        overIndex = newTasks.findIndex(t => t.id === lastTaskInCol.id) + 1;
      } else {
        overIndex = newTasks.length;
      }
    }

    // Move item in array
    if (overIndex !== -1 && activeIndex !== overIndex) {
      newTasks = arrayMove(newTasks, activeIndex, overIndex);
    }

    // Re-assign order numbers to the affected column
    const affectedTasks = newTasks.filter(t => t.status === newStatus);
    const batchUpdateData = affectedTasks.map((t, index) => {
      t.order = index;
      return { id: t.id, status: t.status, order: index };
    });

    setTasks(newTasks);

    // Send batch update to backend
    try {
      await api.post('/tasks/reorder/', { tasks: batchUpdateData });
    } catch (err) {
      console.error(err);
      toast.error('Failed to save task order');
      // Refetch to revert state on failure
      const res = await api.get(`/tasks/?date=${selectedDate}`);
      const data = res.data.results !== undefined ? res.data.results : res.data;
      setTasks(data);
    }
  };

  const openTaskModal = (task?: Task, colId: string = 'todo') => {
    setEditingTask(task);
    setInitialColumn(task ? task.status : colId);
    setModalOpen(true);
  };

  if (loading) {
    return (
      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-slate-100/50 rounded-[2rem] border border-slate-200/50 h-full p-4">
            <div className="h-10 bg-slate-200/50 rounded-xl mb-6 w-1/2"></div>
            <div className="h-32 bg-slate-200/50 rounded-2xl mb-4"></div>
            <div className="h-32 bg-slate-200/50 rounded-2xl mb-4"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 h-full">
          {COLUMNS.map(col => (
            <Column
              key={col.id}
              id={col.id}
              title={col.title}
              tasks={tasks.filter(t => t.status === col.id)}
              onTaskClick={(task) => openTaskModal(task)}
              onAddTask={() => openTaskModal(undefined, col.id)}
            />
          ))}
        </div>
        <DragOverlay>
          {activeTask ? <TaskCard task={activeTask} onClick={() => { }} /> : null}
        </DragOverlay>
      </DndContext>

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        task={editingTask}
        initialColumn={initialColumn}
        selectedDate={selectedDate}
        onSuccess={() => {
          // Re-fetch tasks or update store
          setModalOpen(false);
          api.get(`/tasks/?date=${selectedDate}`).then(res => {
            const data = res.data.results !== undefined ? res.data.results : res.data;
            setTasks(data);
          });
        }}
      />
    </>
  );
}
