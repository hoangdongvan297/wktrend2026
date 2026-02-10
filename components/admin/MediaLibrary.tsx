
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Upload, Trash2, X, Image as ImageIcon, Check } from 'lucide-react';

interface MediaItem {
    _id: string;
    filename: string;
    url: string;
    type: string;
    size: number;
    createdAt: string;
}

interface MediaLibraryProps {
    onSelect?: (url: string) => void;
    embedded?: boolean; // If true, simpler UI for modal
}

export default function MediaLibrary({ onSelect, embedded = false }: MediaLibraryProps) {
    const [mediaRequest, setMediaRequest] = useState<MediaItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [dragActive, setDragActive] = useState(false);

    useEffect(() => {
        fetchMedia();
    }, []);

    const fetchMedia = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/admin/media');
            if (res.ok) {
                const data = await res.json();
                setMediaRequest(data);
            }
        } catch (error) {
            console.error('Error fetching media:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFiles = async (files: FileList | null) => {
        if (!files || files.length === 0) return;

        setUploading(true);
        const formData = new FormData();
        // Currently only upload one at a time for simplicity, can loop for multiple
        formData.append('file', files[0]);

        try {
            const res = await fetch('/api/admin/media', {
                method: 'POST',
                body: formData,
            });

            if (res.ok) {
                await fetchMedia();
            } else {
                alert('Upload failed');
            }
        } catch (error) {
            console.error('Error uploading:', error);
            alert('Error uploading file');
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!confirm('Delete this image?')) return;

        try {
            const res = await fetch(`/api/admin/media?id=${id}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                setMediaRequest(prev => prev.filter(item => item._id !== id));
            } else {
                alert('Delete failed');
            }
        } catch (error) {
            console.error('Delete error:', error);
        }
    };

    // Drag & Drop handlers
    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFiles(e.dataTransfer.files);
        }
    }, []);

    return (
        <div className="space-y-6">
            {/* Upload Area */}
            <div
                className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${dragActive
                        ? 'border-neon-blue bg-neon-blue/10'
                        : 'border-white/10 hover:border-white/20 bg-white/5'
                    }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <input
                    type="file"
                    id="media-upload"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => handleFiles(e.target.files)}
                />
                <label htmlFor="media-upload" className="cursor-pointer flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center mb-2">
                        {uploading ? (
                            <div className="animate-spin w-6 h-6 border-2 border-neon-blue border-t-transparent rounded-full" />
                        ) : (
                            <Upload className="w-6 h-6 text-white/60" />
                        )}
                    </div>
                    <span className="text-white font-medium">
                        {uploading ? 'Uploading...' : 'Click or Drag images here'}
                    </span>
                    <span className="text-white/40 text-sm">Supports JPG, PNG, WEBP</span>
                </label>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {loading ? (
                    <div className="col-span-full text-center py-8 text-white/40">Loading media...</div>
                ) : mediaRequest.length === 0 ? (
                    <div className="col-span-full text-center py-8 text-white/40">No images found. Upload one to get started.</div>
                ) : (
                    mediaRequest.map((item) => (
                        <div
                            key={item._id}
                            className="group relative aspect-square bg-black/40 rounded-xl overflow-hidden border border-white/10 cursor-pointer hover:border-neon-blue transition-all"
                            onClick={() => onSelect && onSelect(item.url)}
                        >
                            <img
                                src={item.url}
                                alt={item.filename}
                                className="w-full h-full object-cover"
                            />

                            {/* Overlay */}
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2">
                                <p className="text-xs text-white truncate mb-2">{item.filename}</p>
                                <button
                                    onClick={(e) => handleDelete(item._id, e)}
                                    className="p-1.5 bg-red-500/20 hover:bg-red-500/40 text-red-500 rounded-lg self-end"
                                    title="Delete"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Selection Indicator (optional visual cue) */}
                            {onSelect && (
                                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <div className="w-6 h-6 bg-neon-blue rounded-full flex items-center justify-center shadow-lg">
                                        <Check className="w-3 h-3 text-black font-bold" />
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
