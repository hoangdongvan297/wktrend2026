'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
    Save, ArrowLeft, Image as ImageIcon, Globe,
    Settings, Tag, Clock, ChevronRight, Eye, Sparkles, Plus, X
} from 'lucide-react';
import MediaLibrary from '@/components/admin/MediaLibrary';

export default function EditPostPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;
    const isNew = id === 'new';

    const [loading, setLoading] = useState(!isNew);
    const [saving, setSaving] = useState(false);
    const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        slug: '',
        content: '',
        excerpt: '',
        featuredImage: '',
        category: 'Trending',
        tags: [] as string[],
        status: 'draft' as 'draft' | 'published' | 'scheduled',
        metaTitle: '',
        metaDescription: '',
        keywords: [] as string[],
        author: 'TrendzWorld Team'
    });

    useEffect(() => {
        if (!isNew) {
            fetchPost();
        }
    }, [id]);

    const fetchPost = async () => {
        try {
            const res = await fetch(`/api/admin/articles/${id}`);
            const data = await res.json();
            if (res.ok) {
                setFormData(data);
            }
        } catch (error) {
            console.error('Error fetching post:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const url = isNew ? '/api/admin/articles' : `/api/admin/articles/${id}`;
            const method = isNew ? 'POST' : 'PUT';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                const data = await res.json();
                alert('Post saved successfully!');
                if (isNew) router.push(`/admin/posts/edit/${data._id}`);
            } else {
                const err = await res.json();
                alert(`Error: ${err.error}`);
            }
        } catch (error) {
            console.error('Error saving post:', error);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
            return;
        }

        setSaving(true);
        try {
            const res = await fetch(`/api/admin/articles/${id}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                alert('Post deleted successfully!');
                router.push('/admin/posts');
            } else {
                const err = await res.json();
                alert(`Error: ${err.error}`);
            }
        } catch (error) {
            console.error('Error deleting post:', error);
            alert('Failed to delete post');
        } finally {
            setSaving(false);
        }
    };

    const generateSlug = () => {
        const slug = formData.title
            .toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .replace(/\s+/g, '-');
        setFormData({ ...formData, slug });
    };

    if (loading) return <div className="p-8 text-white text-center">Loading Editor...</div>;

    return (
        <div className="min-h-screen -m-8 p-8">
            <div className="max-w-[1400px] mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-md sticky top-0 z-50">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.push('/admin/posts')}
                            className="p-2 hover:bg-white/10 rounded-xl transition-all"
                        >
                            <ArrowLeft className="w-6 h-6 text-white/60" />
                        </button>
                        <div>
                            <h1 className="text-xl font-bold text-white">
                                {isNew ? 'Create New Post' : 'Edit Post'}
                            </h1>
                            <p className="text-xs text-white/40">ID: {id}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="px-4 py-2 text-white/60 hover:text-white transition-all text-sm font-bold">
                            Preview Changes
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold shadow-lg hover:shadow-blue-500/20 transition-all disabled:opacity-50"
                        >
                            {saving ? 'Saving...' : <><Save className="w-4 h-4" /> Save Post</>}
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-8 space-y-6">
                        <div className="glass-dark p-6 rounded-2xl space-y-6">
                            <div className="space-y-4">
                                <input
                                    type="text"
                                    placeholder="Enter Title Here"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    onBlur={isNew ? generateSlug : undefined}
                                    className="w-full bg-transparent border-none text-4xl font-black text-white focus:outline-none placeholder:text-slate-600"
                                />
                                <div className="flex items-center gap-2 text-sm">
                                    <span className="text-slate-400">Permalink:</span>
                                    <span className="text-blue-500 underline">trendzworld.com/blog/</span>
                                    <input
                                        type="text"
                                        value={formData.slug}
                                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                        className="bg-white/10 border border-white/10 rounded px-2 py-0.5 text-slate-300 focus:outline-none min-w-[300px]"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex border-b border-white/10 pb-2 mb-4 gap-4">
                                    <button className="text-sm font-bold text-blue-400 border-b-2 border-blue-400 pb-2">Visual</button>
                                    <button className="text-sm font-bold text-white/40 hover:text-white/60 pb-2">Text</button>
                                    <button className="flex items-center gap-1.5 text-xs text-purple-400 ml-auto bg-purple-400/10 px-3 py-1 rounded-full border border-purple-400/20 hover:bg-purple-400/20 transition-all">
                                        <Sparkles className="w-3.5 h-3.5" />
                                        AI Refine
                                    </button>
                                </div>
                                <textarea
                                    placeholder="Start writing your amazing story..."
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    className="w-full bg-transparent border-none min-h-[500px] text-slate-200 leading-relaxed focus:outline-none resize-none placeholder:text-slate-600"
                                />
                            </div>
                        </div>

                        {/* Excerpt Card */}
                        <div className="glass-dark p-6 rounded-2xl">
                            <h3 className="text-lg font-bold text-white mb-4">Excerpt</h3>
                            <textarea
                                placeholder="A brief summary for search results and cards..."
                                value={formData.excerpt}
                                onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 h-24"
                            />
                        </div>

                        {/* SEO Settings */}
                        <div className="glass-dark p-6 rounded-2xl">
                            <div className="flex items-center gap-2 mb-6">
                                <Globe className="w-5 h-5 text-blue-400" />
                                <h3 className="text-lg font-bold text-white">SEO Settings</h3>
                            </div>
                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Focus Keyphrase</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. viral trends"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-slate-200 placeholder:text-slate-600 focus:outline-none"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-500 uppercase">SEO Title</label>
                                    <input
                                        type="text"
                                        value={formData.metaTitle}
                                        onChange={(e) => setFormData({ ...formData, metaTitle: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-slate-200 focus:outline-none"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Meta Description</label>
                                    <textarea
                                        value={formData.metaDescription}
                                        onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-slate-200 focus:outline-none h-20"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-4 space-y-6">
                        {/* Status & Publish */}
                        <div className="glass-dark p-6 rounded-2xl">
                            <div className="flex items-center gap-2 mb-4">
                                <Settings className="w-5 h-5 text-purple-400" />
                                <h3 className="text-lg font-bold text-white">Publish</h3>
                            </div>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between py-2 border-b border-white/5 text-sm">
                                    <span className="flex items-center gap-2 text-slate-400"><Clock className="w-4 h-4" /> Status:</span>
                                    <select
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                                        className="bg-[#0f172a] text-blue-400 font-bold focus:outline-none p-1 rounded border border-white/10"
                                    >
                                        <option value="draft">Draft</option>
                                        <option value="published">Published</option>
                                        <option value="scheduled">Scheduled</option>
                                    </select>
                                </div>
                                <div className="flex items-center justify-between py-2 border-b border-white/5 text-sm">
                                    <span className="flex items-center gap-2 text-white/40"><Globe className="w-4 h-4" /> Visibility:</span>
                                    <span className="text-blue-400 font-bold underline cursor-pointer">Public</span>
                                </div>
                                <div className="pt-2">
                                    <button
                                        onClick={handleDelete}
                                        disabled={saving || isNew}
                                        className="w-full py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl font-bold transition-all border border-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {saving ? 'Deleting...' : 'Move to Trash'}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Category */}
                        <div className="glass-dark p-6 rounded-2xl">
                            <div className="flex items-center gap-2 mb-4">
                                <Tag className="w-5 h-5 text-red-400" />
                                <h3 className="text-lg font-bold text-white">Categories</h3>
                            </div>
                            <div className="space-y-3">
                                {['Trending', 'Music', 'Velocity', 'News', 'Technology'].map((cat) => (
                                    <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                                        <input
                                            type="radio"
                                            name="category"
                                            checked={formData.category === cat}
                                            onChange={() => setFormData({ ...formData, category: cat })}
                                            className="w-4 h-4 accent-purple-600"
                                        />
                                        <span className="text-sm text-slate-400 group-hover:text-white transition-colors">{cat}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Featured Image */}
                        <div className="glass-dark p-6 rounded-2xl">
                            <div className="flex items-center gap-2 mb-4">
                                <ImageIcon className="w-5 h-5 text-teal-400" />
                                <h3 className="text-lg font-bold text-white">Featured Image</h3>
                            </div>
                            <div
                                onClick={() => setIsMediaModalOpen(true)}
                                className="aspect-video rounded-xl bg-white/5 border border-dashed border-white/20 flex flex-col items-center justify-center gap-2 group cursor-pointer hover:bg-white/10 transition-all overflow-hidden relative"
                            >
                                {formData.featuredImage ? (
                                    <img src={formData.featuredImage} className="w-full h-full object-cover" />
                                ) : (
                                    <>
                                        <Plus className="w-8 h-8 text-slate-600 group-hover:text-white transition-all" />
                                        <span className="text-xs font-bold text-slate-600 group-hover:text-white">Set featured image</span>
                                    </>
                                )}
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                    <span className="text-white font-bold text-sm">Change Image</span>
                                </div>
                            </div>
                            <input
                                type="text"
                                placeholder="Or paste URL..."
                                value={formData.featuredImage}
                                onChange={(e) => setFormData({ ...formData, featuredImage: e.target.value })}
                                className="w-full mt-3 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Media Library Modal */}
            {isMediaModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="glass-dark w-full max-w-5xl h-[80vh] flex flex-col rounded-2xl relative animate-in fade-in zoom-in duration-200">
                        <div className="flex items-center justify-between p-6 border-b border-white/10">
                            <h2 className="text-xl font-bold text-white">Select Media</h2>
                            <button
                                onClick={() => setIsMediaModalOpen(false)}
                                className="p-2 hover:bg-white/10 rounded-lg text-white/60 hover:text-white"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-6">
                            <MediaLibrary
                                embedded
                                onSelect={(url) => {
                                    setFormData({ ...formData, featuredImage: url });
                                    setIsMediaModalOpen(false);
                                }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

