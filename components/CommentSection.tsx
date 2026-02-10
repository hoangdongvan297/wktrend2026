'use client';

import { useState, useEffect } from 'react';
import { MessageCircle, Send } from 'lucide-react';
import { addComment, getComments } from '@/app/actions/comment-actions';
import { formatDistanceToNow } from 'date-fns';

interface Comment {
    _id: string;
    videoId: string;
    content: string;
    createdAt: string;
}

export default function CommentSection({ videoId }: { videoId: string }) {
    const [comments, setComments] = useState<Comment[]>([]);
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Load comments on mount
    useEffect(() => {
        loadComments();
    }, [videoId]);

    const loadComments = async () => {
        const result = await getComments(videoId);
        if (result.success && result.comments) {
            setComments(result.comments);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!content.trim()) {
            setError('Please enter a comment');
            return;
        }

        setLoading(true);

        const formData = new FormData();
        formData.append('videoId', videoId);
        formData.append('content', content);

        const result = await addComment(formData);

        setLoading(false);

        if (result.success) {
            setSuccess('Comment posted successfully!');
            setContent('');
            loadComments(); // Reload comments
            setTimeout(() => setSuccess(''), 3000);
        } else {
            setError(result.error || 'Failed to post comment');
        }
    };

    return (
        <div className="glossy-card p-6 rounded-2xl mt-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <MessageCircle className="w-5 h-5" />
                Comments ({comments.length})
            </h2>

            {/* Comment Form */}
            <form onSubmit={handleSubmit} className="mb-8">
                <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Share your thoughts... (No links allowed)"
                    maxLength={500}
                    className="w-full px-4 py-3 rounded-xl bg-white/60 border border-gray-200 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all resize-none shadow-sm"
                    rows={3}
                />

                <div className="flex items-center justify-between mt-3">
                    <span className="text-sm text-gray-500 font-medium">
                        {content.length}/500
                    </span>

                    <button
                        type="submit"
                        disabled={loading || !content.trim()}
                        className="btn-primary px-6 py-2.5 rounded-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg transition-all"
                    >
                        <Send className="w-4 h-4" />
                        {loading ? 'Posting...' : 'Post Comment'}
                    </button>
                </div>

                {error && (
                    <div className="mt-3 px-4 py-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm font-medium">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mt-3 px-4 py-3 rounded-lg bg-green-50 border border-green-100 text-green-600 text-sm font-medium">
                        {success}
                    </div>
                )}
            </form>

            {/* Comments List */}
            <div className="space-y-4">
                {comments.length === 0 ? (
                    <div className="text-center py-12 bg-white/40 rounded-xl border border-dashed border-gray-300">
                        <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500 font-medium">
                            No comments yet. Be the first to start the conversation!
                        </p>
                    </div>
                ) : (
                    comments.map((comment) => (
                        <div key={comment._id} className="p-5 rounded-xl bg-white/60 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                            <p className="text-gray-800 leading-relaxed mb-3">
                                {comment.content}
                            </p>
                            <span className="text-xs text-gray-500 font-medium flex items-center gap-1">
                                {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                            </span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
