import { BarChart3, FileText, Key, Settings, Lightbulb, TrendingUp, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { getAdminArticlesAction } from '@/app/actions/blog-actions';
import { suggestArticleTopicsAction, analyzeContentGapsAction } from '@/app/actions/ai-recommendations-actions';

export default async function AdminDashboard() {
    const articles = await getAdminArticlesAction(50, 'all');
    const publishedArticles = articles.filter((a: any) => a.status === 'published');
    const totalViews = publishedArticles.reduce((sum: number, a: any) => sum + (a.viewCount || 0), 0);

    // Get AI-powered recommendations
    const topicSuggestions = await suggestArticleTopicsAction(5);
    const contentGaps = await analyzeContentGapsAction();

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
                <p className="text-slate-400">Manage your content and settings</p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-dark p-6 rounded-2xl">
                    <div className="flex items-center gap-3 mb-2">
                        <FileText className="w-5 h-5 text-neon-purple" />
                        <span className="text-slate-400 text-sm">Total Articles</span>
                    </div>
                    <p className="text-3xl font-bold text-white">{articles.length}</p>
                    <p className="text-xs text-slate-500 mt-1">{publishedArticles.length} published</p>
                </div>

                <div className="glass-dark p-6 rounded-2xl">
                    <div className="flex items-center gap-3 mb-2">
                        <TrendingUp className="w-5 h-5 text-neon-blue" />
                        <span className="text-slate-400 text-sm">Total Views</span>
                    </div>
                    <p className="text-3xl font-bold text-white">{totalViews.toLocaleString()}</p>
                    <p className="text-xs text-slate-500 mt-1">
                        {Math.round(totalViews / publishedArticles.length || 0)} avg/article
                    </p>
                </div>

                <div className="glass-dark p-6 rounded-2xl">
                    <div className="flex items-center gap-3 mb-2">
                        <BarChart3 className="w-5 h-5 text-neon-green" />
                        <span className="text-slate-400 text-sm">AI Generated</span>
                    </div>
                    <p className="text-3xl font-bold text-white">
                        {articles.filter((a: any) => a.generatedBy && a.generatedBy !== 'manual').length}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                        {Math.round((articles.filter((a: any) => a.generatedBy && a.generatedBy !== 'manual').length / articles.length) * 100)}% of total
                    </p>
                </div>
            </div>

            {/* AI Recommendations */}
            <div className="glass-dark p-8 rounded-2xl">
                <div className="flex items-center gap-3 mb-6">
                    <Lightbulb className="w-6 h-6 text-yellow-500" />
                    <div>
                        <h2 className="text-2xl font-bold text-white">Content Recommendations</h2>
                        <p className="text-sm text-slate-400">AI-powered suggestions for your next articles</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Topic Suggestions */}
                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold text-white mb-3">Trending Topics</h3>
                        {topicSuggestions.slice(0, 3).map((suggestion, index) => (
                            <div key={index} className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                                <div className="flex items-start justify-between mb-2">
                                    <h4 className="text-white font-semibold flex-1">{suggestion.topic}</h4>
                                    <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400 ml-2">
                                        {suggestion.trendingScore}%
                                    </span>
                                </div>
                                <p className="text-sm text-slate-400 mb-2">{suggestion.reason}</p>
                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                    <span className="capitalize">{suggestion.suggestedProvider}</span>
                                    <span>•</span>
                                    <span>{suggestion.region}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Content Gaps */}
                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold text-white mb-3">Content Gaps</h3>
                        {contentGaps.slice(0, 3).map((gap, index) => (
                            <div key={index} className="p-4 rounded-xl bg-white/5">
                                <div className="flex items-center justify-between mb-2">
                                    <h4 className="text-white font-semibold">{gap.category}</h4>
                                    <span className="text-sm text-slate-400">{gap.articleCount} articles</span>
                                </div>
                                <p className="text-sm text-slate-400">{gap.recommendation}</p>
                                {gap.lastPublished && (
                                    <p className="text-xs text-slate-500 mt-1">
                                        Last: {new Date(gap.lastPublished).toLocaleDateString()}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-6 pt-6 border-t border-white/10">
                    <Link
                        href="/admin/content/generate"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold transition-all shadow-lg"
                    >
                        <Lightbulb className="w-5 h-5" />
                        Generate Article from Suggestions
                    </Link>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Link
                    href="/admin/content"
                    className="glass-dark p-6 rounded-2xl hover:bg-white/10 transition-colors group"
                >
                    <FileText className="w-8 h-8 text-neon-purple mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="text-lg font-bold text-white mb-1">Content</h3>
                    <p className="text-sm text-slate-400">Manage articles</p>
                </Link>

                <Link
                    href="/admin/analytics/content"
                    className="glass-dark p-6 rounded-2xl hover:bg-white/10 transition-colors group"
                >
                    <BarChart3 className="w-8 h-8 text-neon-blue mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="text-lg font-bold text-white mb-1">Analytics</h3>
                    <p className="text-sm text-slate-400">View performance</p>
                </Link>

                <Link
                    href="/admin/api-keys"
                    className="glass-dark p-6 rounded-2xl hover:bg-white/10 transition-colors group"
                >
                    <Key className="w-8 h-8 text-neon-green mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="text-lg font-bold text-white mb-1">API Keys</h3>
                    <p className="text-sm text-slate-400">Manage keys</p>
                </Link>

                <Link
                    href="/admin/settings"
                    className="glass-dark p-6 rounded-2xl hover:bg-white/10 transition-colors group"
                >
                    <Settings className="w-8 h-8 text-neon-pink mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="text-lg font-bold text-white mb-1">Settings</h3>
                    <p className="text-sm text-slate-400">Configure site</p>
                </Link>
            </div>
        </div>
    );
}
