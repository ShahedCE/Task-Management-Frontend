'use client';

import React, { useState, useEffect } from 'react';
import ImageSidebar from '@/components/annotate/ImageSidebar';
import AnnotationSidebar from '@/components/annotate/AnnotationSidebar';
import AnnotationCanvas from '@/components/annotate/AnnotationCanvas';
import { Image as ImageType } from '@/types';
import api from '@/lib/api';
import { toast } from 'sonner';

export default function AnnotatePage() {
  const [images, setImages] = useState<ImageType[]>([]);
  const [selectedImageId, setSelectedImageId] = useState<number | null>(null);
  const [hoveredAnnotationId, setHoveredAnnotationId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchImages = async () => {
      try {
        const res = await api.get('/images/');
        const data = res.data.results !== undefined ? res.data.results : res.data;
        setImages(data);
        if (data.length > 0) {
          setSelectedImageId(data[0].id);
        }
      } catch (err) {
        console.error('Failed to fetch images', err);
        toast.error('Failed to load images');
      } finally {
        setLoading(false);
      }
    };
    fetchImages();
  }, []);

  const selectedImage = images.find(img => img.id === selectedImageId);

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Left Sidebar */}
      <ImageSidebar 
        images={images}
        selectedImageId={selectedImageId}
        onSelectImage={setSelectedImageId}
        onImageDelete={(id) => {
          setImages(prev => prev.filter(img => img.id !== id));
          if (selectedImageId === id) setSelectedImageId(null);
        }}
        onUploadSuccess={(newImage) => {
          setImages(prev => [newImage, ...prev]);
          setSelectedImageId(newImage.id);
          toast.success('Image uploaded');
        }}
      />

      {/* Main Center Area */}
      {selectedImage ? (
        <AnnotationCanvas 
          image={selectedImage}
          hoveredId={hoveredAnnotationId}
          onHover={setHoveredAnnotationId}
          onAnnotationAdded={(ann) => {
            setImages(prev => prev.map(img => 
              img.id === selectedImage.id 
                ? { ...img, annotations: [...img.annotations, ann] }
                : img
            ));
          }}
        />
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center bg-slate-50/50 text-slate-400">
          {loading ? (
            <div className="font-semibold animate-pulse">Initializing Interface...</div>
          ) : (
            <div className="font-semibold">Select or upload an image to begin annotation</div>
          )}
        </div>
      )}

      {/* Right Sidebar */}
      {selectedImage && (
        <AnnotationSidebar 
          annotations={selectedImage.annotations}
          hoveredId={hoveredAnnotationId}
          onHover={setHoveredAnnotationId}
          onDelete={async (annId) => {
            try {
              await api.delete(`/annotations/${annId}/`);
              setImages(prev => prev.map(img => 
                img.id === selectedImage.id 
                  ? { ...img, annotations: img.annotations.filter(a => a.id !== annId) }
                  : img
              ));
              toast.success('Annotation deleted');
            } catch (e) {
              toast.error('Failed to delete annotation');
            }
          }}
        />
      )}
    </div>
  );
}
