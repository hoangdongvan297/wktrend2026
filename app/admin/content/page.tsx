import { FileText, Calendar, Eye, Edit, Trash2, Plus } from 'lucide-react';
import Link from 'next/link';
import { getAdminArticlesAction } from '@/app/actions/blog-actions';

export default async function ContentManagementPage() {
    // Fetch real articles from database (including drafts)
    const articles = await getAdminArticlesAction(100, 'all');

    // Calculate stats
    const totalViews = articles.reduce((acc, a) => acc + (a.viewCount || 0), 0);
    const publishedCount = articles.filter(a => a.status === 'published').length;

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">
                        Content Management
                    </h1>
                    <p className="text-slate-400">
                        Manage articles and AI-generated content
                    </p>
                </div>

                <Link href="/admin/content/generate" className="btn-primary flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Generate New Article
                </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-dark p-6 rounded-2xl">
                    <div className="flex items-center gap-3 mb-2">
                        <FileText className="w-5 h-5 text-neon-purple" />
                        <span className="text-slate-400 text-sm">Total Articles</span>
                    </div>
                    <p className="text-3xl font-bold text-white">{articles.length}</p>
                </div>

                <div className="glass-dark p-6 rounded-2xl">
                    <div className="flex items-center gap-3 mb-2">
                        <Eye className="w-5 h-5 text-neon-blue" />
                        <span className="text-slate-400 text-sm">Total Views</span>
                    </div>
                    <p className="text-3xl font-bold text-white">
                        {totalViews.toLocaleString()}
                    </p>
                </div>

                <div className="glass-dark p-6 rounded-2xl">
                    <div className="flex items-center gap-3 mb-2">
                        <Calendar className="w-5 h-5 text-neon-green" />
                        <span className="text-slate-400 text-sm">Published</span>
                    </div>
                    <p className="text-3xl font-bold text-white">
                        {publishedCount}
                    </p>
                </div>
            </div>

            {/* Filters (Client-side interactivity would require a client component wrapper or search params) */}
            <div className="flex items-center gap-4">
                <Link href="/admin/content?status=all" className="px-4 py-2 rounded-lg bg-gradient-primary text-white font-semibold">
                    All Articles
                </Link>
                <Link href="/admin/content?status=published" className="px-4 py-2 rounded-lg bg-white/5 text-white/70 hover:bg-white/10 font-semibold transition-colors">
                    Published
                </Link>
                <Link href="/admin/content?status=draft" className="px-4 py-2 rounded-lg bg-white/5 text-white/70 hover:bg-white/10 font-semibold transition-colors">
                    Drafts
                </Link>
            </div>

            {/* Articles List */}
            <div className="space-y-4">
                {articles.length === 0 ? (
                    <div className="text-white/40 text-center py-8">No articles found.</div>
                ) : (
                    articles.map((article: any) => (
                        <div key={article.slug} className="glass-dark p-6 rounded-2xl group hover:bg-white/5 transition-colors">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="text-xl font-semibold text-white group-hover:text-neon-blue transition-colors">
                                            {article.title}
                                        </h3>
                                        {article.status === 'published' ? (
                                            <span className="px-3 py-1 rounded-full bg-neon-green/20 text-neon-green text-xs font-semibold">
                                                Published
                                            </span>
                                        ) : (
                                            <span className="px-3 py-1 rounded-full bg-white/10 text-white/60 text-xs font-semibold">
                                                {article.status}
                                            </span>
                                        )}
                                    </div>

                                    <p className="text-slate-400 text-sm mb-4">
                                        /blog/{article.slug}
                                    </p>

                                    <div className="flex items-center gap-6 text-sm text-slate-400">
                                        {article.publishedAt && (
                                            <div className="flex items-center gap-2">
                                                <Calendar className="w-4 h-4" />
                                                {new Date(article.publishedAt).toLocaleDateString()}
                                            </div>
                                        )}
                                        <div className="flex items-center gap-2">
                                            <Eye className="w-4 h-4" />
                                            {article.viewCount?.toLocaleString() || 0} views
                                        </div>
                                        {article.generatedBy && (
                                            <div className="px-2 py-1 rounded bg-white/5 text-xs capitalize">
                                                {article.generatedBy}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Link
                                        href={`/blog/${article.slug}`}
                                        target="_blank"
                                        className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors"
                                        title="View"
                                    >
                                        <Eye className="w-4 h-4" />
                                    </Link>
                                    <Link
                                        href={`/admin/content/edit/${article.slug}`}
                                        className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors"
                                        title="Edit"
                                    >
                                        <Edit className="w-4 h-4" />
                                    </Link>
                                    {/* Delete button would need to be a client component or server action form */}
                                    <button className="p-2 rounded-lg bg-neon-pink/10 hover:bg-neon-pink/20 text-neon-pink transition-colors" title="Delete">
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
