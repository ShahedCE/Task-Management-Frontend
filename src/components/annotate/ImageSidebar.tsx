'use client';

import React, { useRef, useState } from 'react';
import { Image as ImageType } from '@/types';
import { cn } from '@/lib/utils';
import { Trash2, Upload, Loader2, Image as ImageIcon } from 'lucide-react';
import api from '@/lib/api';
import { motion } from 'framer-motion';

interface ImageSidebarProps {
  images: ImageType[];
  selectedImageId: number | null;
  onSelectImage: (id: number) => void;
  onImageDelete: (id: number) => void;
  onUploadSuccess: (image: ImageType) => void;
}

export default function ImageSidebar({ images, selectedImageId, onSelectImage, onImageDelete, onUploadSuccess }: ImageSidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    
    try {
      for (let i = 0; i < files.length; i++) {
        const formData = new FormData();
        formData.append('file', files[i]);
        const res = await api.post('/images/', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        onUploadSuccess(res.data);
      }
    } catch (err) {
      console.error('Failed to upload image', err);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (confirm('Delete this image and all annotations?')) {
      try {
        await api.delete(`/images/${id}/`);
        onImageDelete(id);
      } catch (err) {
        console.error('Failed to delete image', err);
      }
    }
  };

  return (
    <div className="w-64 flex-shrink-0 bg-white/60 backdrop-blur-xl border-r border-slate-200/60 flex flex-col h-full shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
      <div className="p-4 border-b border-slate-200/60">
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-electric-violet text-white rounded-xl font-bold hover:bg-electric-violet-light transition-colors shadow-sm disabled:opacity-50"
        >
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {uploading ? 'Uploading...' : 'Upload Image'}
        </button>
        <input 
          type="file" 
          multiple
          className="hidden" 
          ref={fileInputRef} 
          onChange={handleFileChange}
          accept="image/*"
        />
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 flex flex-col gap-4">
        {images.length === 0 && !uploading && (
          <div className="flex flex-col items-center justify-center text-slate-400 h-32 text-center">
            <ImageIcon className="w-8 h-8 mb-2 opacity-50" />
            <p className="text-sm font-semibold">No images</p>
          </div>
        )}
        
        {images.map(image => {
          const isSelected = selectedImageId === image.id;
          return (
            <motion.div 
              key={image.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectImage(image.id)}
              className={cn(
                "relative w-full aspect-video rounded-xl overflow-hidden cursor-pointer border-2 transition-all group shadow-sm bg-slate-100",
                isSelected 
                  ? "border-teal-accent ring-4 ring-teal-accent/20" 
                  : "border-transparent hover:border-slate-300"
              )}
            >
              <img 
                src={image.file.startsWith('http') ? image.file : `http://127.0.0.1:8000${image.file.startsWith('/') ? '' : '/'}${image.file}`} 
                alt="Thumbnail" 
                className="w-full h-full object-cover transition-all"
              />
              
              <button 
                onClick={(e) => handleDelete(e, image.id)}
                className="absolute top-1.5 right-1.5 p-1.5 bg-white/90 text-rose-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-500 hover:text-white shadow-sm"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              
              <div className="absolute bottom-1.5 left-1.5 bg-white/90 backdrop-blur-sm text-slate-700 text-[10px] font-bold tracking-wider px-2 py-0.5 rounded shadow-sm border border-slate-200/50">
                {image.annotations.length} targets
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
