'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    FileText, Plus, Search, Filter, MoreVertical,
    Eye, Edit2, Trash2, Calendar, User, Tag
} from 'lucide-react';
import { deleteArticleAction } from '@/app/actions/ai-content-actions';

interface IArticle {
    _id: string;
    title: string;
    slug: string;
    category: string;
    status: 'published' | 'draft' | 'scheduled';
    publishedAt?: string;
    viewCount: number;
    author: string;
}

export default function PostsManagementPage() {
    const router = useRouter();
    const [posts, setPosts] = useState<IArticle[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [deletingId, setDeletingId] = useState<string | null>(null);

    useEffect(() => {
        fetchPosts();
    }, []);

    const fetchPosts = async () => {
        try {
            const res = await fetch('/api/admin/articles'); // I need to ensure this route exists or update it
            const data = await res.json();
            if (Array.isArray(data)) {
                setPosts(data);
            }
        } catch (error) {
            console.error('Error fetching posts:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (postId: string, postTitle: string) => {
        if (!confirm(`Are you sure you want to delete "${postTitle}"? This action cannot be undone.`)) {
            return;
        }

        setDeletingId(postId);
        try {
            const result = await deleteArticleAction(postId);

            if (result.success) {
                // Remove from local state
                setPosts(posts.filter(p => p._id !== postId));
                alert('Post deleted successfully!');
            } else {
                alert(`Error deleting post: ${result.error}`);
            }
        } catch (error: any) {
            console.error('Error deleting post:', error);
            alert(`Failed to delete post: ${error.message}`);
        } finally {
            setDeletingId(null);
        }
    };

    const filteredPosts = posts.filter(post => {
        const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || post.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const statusColors = {
        published: 'bg-green-500/10 text-green-400 border-green-500/20',
        draft: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
        scheduled: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    };

    if (loading) return <div className="p-8 text-white">Loading Posts...</div>;

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Posts Manager</h1>
                    <p className="text-slate-400">Create, edit, and organize your trending news and articles.</p>
                </div>
                <Link
                    href="/admin/posts/new"
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600 to-purple-600 text-white rounded-xl font-bold shadow-lg hover:shadow-red-500/20 transition-all w-full md:w-auto"
                >
                    <Plus className="w-5 h-5" />
                    Create New Post
                </Link>
            </div>

            {/* Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="glass-dark p-4 rounded-xl">
                    <p className="text-slate-500 text-xs uppercase font-bold tracking-widest mb-1">Total</p>
                    <p className="text-2xl font-black text-white">{posts.length}</p>
                </div>
                <div className="glass-dark p-4 rounded-xl">
                    <p className="text-slate-500 text-xs uppercase font-bold tracking-widest mb-1">Published</p>
                    <p className="text-2xl font-black text-green-400">
                        {posts.filter(p => p.status === 'published').length}
                    </p>
                </div>
                <div className="glass-dark p-4 rounded-xl">
                    <p className="text-slate-500 text-xs uppercase font-bold tracking-widest mb-1">Drafts</p>
                    <p className="text-2xl font-black text-yellow-400">
                        {posts.filter(p => p.status === 'draft').length}
                    </p>
                </div>
                <div className="glass-dark p-4 rounded-xl">
                    <p className="text-slate-500 text-xs uppercase font-bold tracking-widest mb-1">Views</p>
                    <p className="text-2xl font-black text-blue-400">
                        {posts.reduce((acc, p) => acc + (p.viewCount || 0), 0).toLocaleString()}
                    </p>
                </div>
            </div>

            {/* Filters & Search */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
                    <input
                        type="text"
                        placeholder="Search posts..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                    />
                </div>
                <div className="flex gap-2">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all font-bold"
                    >
                        <option value="all">All Status</option>
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                        <option value="scheduled">Scheduled</option>
                    </select>
                </div>
            </div>

            {/* Posts List */}
            <div className="space-y-4">
                {filteredPosts.map((post) => (
                    <div key={post._id} className="glass-dark p-6 rounded-2xl hover:bg-white/10 transition-all group">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="flex-1 space-y-2">
                                <div className="flex items-center gap-3">
                                    <h3 className="text-xl font-bold text-white group-hover:text-purple-400 transition-colors">
                                        {post.title}
                                    </h3>
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border ${statusColors[post.status]}`}>
                                        {post.status}
                                    </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 font-bold">
                                    <div className="flex items-center gap-1.5">
                                        <Tag className="w-3.5 h-3.5" />
                                        {post.category || 'Uncategorized'}
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <User className="w-3.5 h-3.5" />
                                        {post.author}
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Calendar className="w-3.5 h-3.5" />
                                        {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : 'No date'}
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Eye className="w-3.5 h-3.5" />
                                        {post.viewCount.toLocaleString()} views
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <Link
                                    href={`/blog/${post.slug}`}
                                    target="_blank"
                                    className="p-3 bg-white/5 hover:bg-white/20 text-white rounded-xl transition-all"
                                    title="View Post"
                                >
                                    <Eye className="w-5 h-5" />
                                </Link>
                                <Link
                                    href={`/admin/posts/edit/${post._id}`}
                                    className="p-3 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 rounded-xl transition-all"
                                    title="Edit Post"
                                >
                                    <Edit2 className="w-5 h-5" />
                                </Link>
                                <button
                                    onClick={() => handleDelete(post._id, post.title)}
                                    disabled={deletingId === post._id}
                                    className="p-3 bg-red-600/10 hover:bg-red-600/20 text-red-500 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    title="Delete Post"
                                >
                                    {deletingId === post._id ? (
                                        <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                                    ) : (
                                        <Trash2 className="w-5 h-5" />
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                ))}

                {filteredPosts.length === 0 && (
                    <div className="py-20 text-center text-slate-500 border border-dashed border-white/10 rounded-3xl">
                        No posts found matching your criteria.
                    </div>
                )}
            </div>
        </div>
    );
}

