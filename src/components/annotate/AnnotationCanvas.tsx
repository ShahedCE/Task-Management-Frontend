'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Stage, Layer, Image as KonvaImage, Line, Circle } from 'react-konva';
import useImage from 'use-image';
import { Image as ImageType, Annotation, Point } from '@/types';
import api from '@/lib/api';
import { MousePointer2, PenTool, ZoomIn, ZoomOut, Save, RotateCcw } from 'lucide-react';
import { ANNOTATION_COLORS } from './AnnotationSidebar';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface AnnotationCanvasProps {
  image: ImageType;
  hoveredId: number | null;
  onAnnotationAdded: (annotation: Annotation) => void;
  onHover: (id: number | null) => void;
}

export default function AnnotationCanvas({ image, hoveredId, onAnnotationAdded, onHover }: AnnotationCanvasProps) {
  const imageUrl = image.file.startsWith('http') ? image.file : `http://127.0.0.1:8000${image.file.startsWith('/') ? '' : '/'}${image.file}`;
  const [konvaImage] = useImage(imageUrl, 'anonymous');
  
  const [mode, setMode] = useState<'select' | 'draw'>('select');
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const stageRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Drawing state
  const [points, setPoints] = useState<Point[]>([]);
  const [mousePos, setMousePos] = useState<Point | null>(null);
  const [isSpaceDown, setIsSpaceDown] = useState(false);
  const [label, setLabel] = useState('');

  // Initial center and scale
  useEffect(() => {
    if (konvaImage && containerRef.current) {
      const container = containerRef.current;
      const scaleX = container.offsetWidth / konvaImage.width;
      const scaleY = container.offsetHeight / konvaImage.height;
      const initialScale = Math.min(scaleX, scaleY) * 0.9; // 90% fit
      
      setScale(initialScale);
      setPosition({
        x: (container.offsetWidth - konvaImage.width * initialScale) / 2,
        y: (container.offsetHeight - konvaImage.height * initialScale) / 2,
      });
    }
  }, [konvaImage]);

  // Spacebar pan listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setIsSpaceDown(true);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setIsSpaceDown(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const handleWheel = (e: any) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;
    
    const scaleBy = 1.1;
    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();

    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };

    const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;
    setScale(newScale);
    setPosition({
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    });
  };

  const getRelativePointerPosition = (stage: any) => {
    const pointerPosition = stage.getPointerPosition();
    return {
      x: (pointerPosition.x - stage.x()) / stage.scaleX(),
      y: (pointerPosition.y - stage.y()) / stage.scaleY()
    };
  };

  const handleStageClick = (e: any) => {
    if (isSpaceDown || mode !== 'draw' || !konvaImage) return;
    
    const stage = e.target.getStage();
    const pos = getRelativePointerPosition(stage);
    
    // Normalize coordinates 0.0 to 1.0 relative to natural image dimensions
    const normalizedPoint = {
      x: pos.x / konvaImage.width,
      y: pos.y / konvaImage.height
    };
    
    // If clicking close to the first point (and we have >2 points), close the polygon
    if (points.length >= 3) {
      const firstPoint = points[0];
      // Convert normalized back to actual to check distance
      const actualFirst = { x: firstPoint.x * konvaImage.width, y: firstPoint.y * konvaImage.height };
      const dist = Math.sqrt(Math.pow(pos.x - actualFirst.x, 2) + Math.pow(pos.y - actualFirst.y, 2));
      
      if (dist < 10 / scale) { // 10px snap radius scaled
        setMode('select');
        return; // wait for user to save
      }
    }
    
    setPoints([...points, normalizedPoint]);
  };

  const handleMouseMove = (e: any) => {
    if (mode === 'draw' && points.length > 0 && konvaImage) {
      const stage = e.target.getStage();
      const pos = getRelativePointerPosition(stage);
      setMousePos({
        x: pos.x / konvaImage.width,
        y: pos.y / konvaImage.height
      });
    }
  };

  const handleSave = async () => {
    if (points.length < 3) {
      toast.error('A polygon must have at least 3 points');
      return;
    }
    
    try {
      const res = await api.post(`/images/${image.id}/annotations/`, {
        label: label || 'Region',
        points: points
      });
      onAnnotationAdded(res.data);
      setPoints([]);
      setLabel('');
      setMousePos(null);
      setMode('select');
      toast.success('Annotation saved');
    } catch (e) {
      console.error(e);
      toast.error('Failed to save annotation');
    }
  };

  const handleReset = () => {
    setPoints([]);
    setMousePos(null);
    setLabel('');
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-slate-50/50">
      {/* Toolbar */}
      <div className="h-16 border-b border-slate-200/60 bg-white/60 backdrop-blur-md flex items-center justify-between px-6 z-10 shadow-sm">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => { setMode('select'); handleReset(); }}
            className={cn("p-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-sm", mode === 'select' ? "bg-white text-electric-violet border border-slate-200" : "text-slate-500 hover:bg-white hover:text-slate-800")}
          >
            <MousePointer2 className="w-4 h-4" />
            <span className="text-sm">Select</span>
          </button>
          
          <button 
            onClick={() => setMode('draw')}
            className={cn("p-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-sm", mode === 'draw' ? "bg-electric-violet text-white shadow-electric-violet/20" : "text-slate-500 hover:bg-white hover:text-slate-800 border border-transparent hover:border-slate-200")}
          >
            <PenTool className="w-4 h-4" />
            <span className="text-sm">Draw</span>
          </button>
        </div>
        
        <div className="flex items-center gap-4">
          {mode === 'draw' && points.length >= 3 && (
            <div className="flex items-center gap-2 mr-4 border-r border-slate-200 pr-6">
              <input 
                value={label}
                onChange={e => setLabel(e.target.value)}
                placeholder="Label name..."
                className="px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-electric-violet/50 shadow-inner w-32"
              />
              <button onClick={handleSave} className="p-2 bg-teal-accent text-white rounded-lg shadow-sm hover:bg-teal-500 transition-colors" title="Save Annotation">
                <Save className="w-4 h-4" />
              </button>
              <button onClick={handleReset} className="p-2 bg-slate-100 text-slate-500 rounded-lg hover:bg-slate-200 hover:text-slate-700 transition-colors" title="Reset Drawing">
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-1 bg-white p-1 rounded-xl shadow-sm border border-slate-200">
            <button onClick={() => setScale(s => s / 1.2)} className="p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 rounded-lg transition-colors">
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-slate-600 w-12 text-center select-none">
              {Math.round(scale * 100)}%
            </span>
            <button onClick={() => setScale(s => s * 1.2)} className="p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 rounded-lg transition-colors">
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Canvas Area */}
      <div 
        ref={containerRef} 
        className={cn("flex-1 relative overflow-hidden", isSpaceDown ? 'cursor-grab active:cursor-grabbing' : mode === 'draw' ? 'cursor-crosshair' : 'cursor-default')}
      >
        <Stage
          ref={stageRef}
          width={containerRef.current?.offsetWidth || 800}
          height={containerRef.current?.offsetHeight || 600}
          onWheel={handleWheel}
          draggable={isSpaceDown || mode === 'select'}
          scaleX={scale}
          scaleY={scale}
          x={position.x}
          y={position.y}
          onDragEnd={(e) => {
            setPosition({ x: e.target.x(), y: e.target.y() });
          }}
          onClick={handleStageClick}
          onMouseMove={handleMouseMove}
        >
          <Layer>
            {konvaImage && (
              <KonvaImage 
                image={konvaImage} 
                width={konvaImage.width} 
                height={konvaImage.height} 
              />
            )}

            {/* Saved Annotations */}
            {konvaImage && image.annotations.map((ann, index) => {
              const color = ANNOTATION_COLORS[index % ANNOTATION_COLORS.length];
              const isHovered = hoveredId === ann.id;
              
              // Denormalize points for Konva
              const absolutePoints = ann.points.flatMap(p => [
                p.x * konvaImage.width, 
                p.y * konvaImage.height
              ]);

              return (
                <Line 
                  key={ann.id}
                  points={absolutePoints}
                  closed
                  stroke={color}
                  strokeWidth={isHovered ? 4 / scale : 2 / scale}
                  fill={isHovered ? `${color}40` : `${color}20`}
                  onMouseEnter={() => onHover(ann.id)}
                  onMouseLeave={() => onHover(null)}
                />
              );
            })}

            {/* Current Drawing Polygon */}
            {konvaImage && points.length > 0 && (
              <>
                <Line 
                  points={
                    [
                      ...points.flatMap(p => [p.x * konvaImage.width, p.y * konvaImage.height]),
                      ...(mousePos && mode === 'draw' ? [mousePos.x * konvaImage.width, mousePos.y * konvaImage.height] : [])
                    ]
                  }
                  closed={false}
                  stroke="#7c3aed" // electric violet
                  strokeWidth={2 / scale}
                  dash={[5 / scale, 5 / scale]}
                />
                
                {points.map((p, i) => (
                  <Circle 
                    key={i}
                    x={p.x * konvaImage.width}
                    y={p.y * konvaImage.height}
                    radius={4 / scale}
                    fill={i === 0 && points.length >= 3 ? "#f43f5e" : "#fff"} // highlight first point when closable
                    stroke="#7c3aed"
                    strokeWidth={2 / scale}
                  />
                ))}
              </>
            )}
          </Layer>
        </Stage>

        {!konvaImage && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-slate-400 font-semibold animate-pulse">Loading Asset...</span>
          </div>
        )}
      </div>
    </div>
  );
}
