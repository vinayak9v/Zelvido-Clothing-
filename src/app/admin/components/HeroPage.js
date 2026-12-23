'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Plus, Trash2, Loader2, Image as ImageIcon } from 'lucide-react';

export default function HeroPage() {
  const [images, setImages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const fetchImages = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/zelvido/admin/hero');
      const result = await response.json();
      if (result.success) setImages(result.data || []);
    } catch (error) {
      console.error('Failed to fetch hero images', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (fileInputRef.current) fileInputRef.current.value = '';

    setIsUploading(true);
    try {
      const uploadData = new FormData();
      uploadData.append('image', file);

      const response = await fetch('/api/zelvido/admin/hero', {
        method: 'POST',
        body: uploadData,
      });

      if (response.ok) {
        fetchImages();
      } else {
        const err = await response.json();
        alert(`Upload failed: ${err.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Upload error', error);
      alert('An error occurred while uploading.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this slide from the Hero section?')) return;

    try {
      const response = await fetch(`/api/zelvido/admin/hero/${id}`, { method: 'DELETE' });
      if (response.ok) {
        fetchImages();
      } else {
        alert('Failed to delete image.');
      }
    } catch (error) {
      console.error('Delete error', error);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#f4f5f7]">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-xs text-gray-500 mb-1">
            Dashboard &gt; <span className="text-black font-semibold">Hero Banner</span>
          </p>
          <h1 className="text-2xl font-bold text-gray-900">Hero Banner</h1>
          <p className="text-sm text-gray-500 mt-1">Manage the home page hero background slider</p>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="px-5 py-2.5 bg-black text-white font-medium rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2 w-fit disabled:bg-gray-400"
        >
          {isUploading ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
          {isUploading ? 'Uploading...' : 'Upload Slide'}
        </button>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          ref={fileInputRef}
          onChange={handleUpload}
        />
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm flex-1 overflow-auto p-6">
        {isLoading ? (
          <div className="text-center py-12 text-gray-500">
            <Loader2 size={24} className="mx-auto animate-spin mb-2" />
            Loading images...
          </div>
        ) : images.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <ImageIcon size={32} className="mx-auto mb-2 text-gray-300" />
            No hero slides yet. Upload one to get started.
            <p className="text-xs text-gray-400 mt-2">Until you upload one, the home page shows a default banner.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {images.map((img) => (
              <div key={img.id} className="group relative aspect-video rounded-lg border border-gray-200 bg-gray-50 overflow-hidden">
                <Image src={img.imageUrl} alt="Hero slide" fill className="object-cover" />
                <button
                  onClick={() => handleDelete(img.id)}
                  className="absolute top-1.5 right-1.5 p-1.5 bg-black/60 text-white rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all"
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
