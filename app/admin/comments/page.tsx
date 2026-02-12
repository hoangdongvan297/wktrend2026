'use client';

import { useState, useEffect } from 'react';
import { MessageSquare, Trash2, CheckCircle, XCircle, Clock, User, FileText, Search } from 'lucide-react';
import { getCommentsAction, updateCommentStatusAction, deleteCommentAction } from '@/app/actions/comment-actions';

export default function CommentsPage() {
    const [comments, setComments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadComments();
    }, []);

    const loadComments = async () => {
        setLoading(true);
        try {
            const data = await getCommentsAction(100);
            setComments(data);
        } catch (error) {
            console.error('Error loading comments:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id: string, status: string) => {
        try {
            await updateCommentStatusAction(id, status);
            setComments(comments.map(c => c.id === id ? { ...c, status } : c));
        } catch (error) {
            alert('Failed to update status');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this comment?')) return;
        try {
            await deleteCommentAction(id);
            setComments(comments.filter(c => c.id !== id));
        } catch (error) {
            alert('Failed to delete comment');
        }
    };

    const filteredComments = comments.filter(c => {
        const matchesFilter = filter === 'all' || c.status === filter;
        const matchesSearch = c.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.authorName.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    if (loading) return <div className="p-8 text-white text-center">Loading Comments...</div>;

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Comment Moderation</h1>
                    <p className="text-slate-400">Manage and moderate user comments across articles</p>
                </div>
            </div>

            {/* Filters & Search */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between glass-dark p-4 rounded-2xl">
                <div className="flex items-center gap-2">
                    {['all', 'pending', 'approved', 'spam'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all capitalize ${filter === f ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
                <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        type="text"
                        placeholder="Search comments..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
            </div>

            {/* Comments List */}
            <div className="space-y-4">
                {filteredComments.length === 0 ? (
                    <div className="py-20 text-center text-white/20 border border-dashed border-white/10 rounded-3xl">
                        No comments found.
                    </div>
                ) : (
                    filteredComments.map((comment) => (
                        <div key={comment.id} className="glass-dark p-6 rounded-2xl group transition-all">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center flex-shrink-0">
                                    <User className="w-5 h-5 text-slate-400" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="font-bold text-white">{comment.authorName}</span>
                                        <span className="text-xs text-slate-500 flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {new Date(comment.createdAt).toLocaleString()}
                                        </span>
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${comment.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                                                comment.status === 'spam' ? 'bg-red-500/20 text-red-400' :
                                                    'bg-yellow-500/20 text-yellow-400'
                                            }`}>
                                            {comment.status}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-blue-400 mb-3">
                                        <FileText className="w-3 h-3" />
                                        <span>On article: {comment.articleTitle || 'Unknown Article'}</span>
                                    </div>
                                    <p className="text-slate-300 text-sm leading-relaxed">{comment.content}</p>
                                </div>
                                <div className="flex gap-2">
                                    {comment.status !== 'approved' && (
                                        <button
                                            onClick={() => handleStatusUpdate(comment.id, 'approved')}
                                            className="p-2 bg-green-500/10 text-green-400 hover:bg-green-500/20 rounded-lg transition-all"
                                            title="Approve"
                                        >
                                            <CheckCircle className="w-4 h-4" />
                                        </button>
                                    )}
                                    {comment.status !== 'spam' && (
                                        <button
                                            onClick={() => handleStatusUpdate(comment.id, 'spam')}
                                            className="p-2 bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20 rounded-lg transition-all"
                                            title="Mark as Spam"
                                        >
                                            <XCircle className="w-4 h-4" />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDelete(comment.id)}
                                        className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition-all"
                                        title="Delete"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
