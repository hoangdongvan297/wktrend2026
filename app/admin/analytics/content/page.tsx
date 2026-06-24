import { BarChart3, TrendingUp, Eye, Zap, Calendar, DollarSign } from 'lucide-react';
import { getAdminArticlesAction } from '@/app/actions/blog-actions';

export default async function ContentAnalyticsPage() {
    const articles = await getAdminArticlesAction(200, 'all');

    // Calculate metrics
    const totalArticles = articles.length;
    const publishedArticles = articles.filter((a: any) => a.status === 'published');
    const totalViews = publishedArticles.reduce((sum: number, a: any) => sum + (a.viewCount || 0), 0);

    // AI Provider stats
    const openRouterArticles = articles.filter((a: any) => a.generatedBy === 'openrouter');
    const legacyAIArticles = articles.filter((a: any) => ['claude', 'gpt4', 'grok', 'gemini'].includes(a.generatedBy));
    const providerStats = {
        openrouter: openRouterArticles.length,
        legacy: legacyAIArticles.length,
        manual: articles.filter((a: any) => a.generatedBy === 'manual').length,
    };

    // Top performing articles
    const topArticles = [...publishedArticles]
        .sort((a: any, b: any) => (b.viewCount || 0) - (a.viewCount || 0))
        .slice(0, 10);

    // Content velocity (articles per week)
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const articlesThisWeek = publishedArticles.filter((a: any) =>
        new Date(a.publishedAt) >= oneWeekAgo
    ).length;

    // AI cost estimation. OpenRouter generation is configured to use free models only.
    const totalAICost = 0;

    // Provider performance (avg views per article)
    const providerPerformance = {
        openrouter: providerStats.openrouter > 0
            ? Math.round(openRouterArticles
                .reduce((sum: number, a: any) => sum + (a.viewCount || 0), 0) / providerStats.openrouter)
            : 0,
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Content Analytics</h1>
                <p className="text-slate-400">Performance insights and AI provider comparison</p>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="glass-dark p-6 rounded-2xl">
                    <div className="flex items-center gap-3 mb-2">
                        <BarChart3 className="w-5 h-5 text-neon-purple" />
                        <span className="text-slate-400 text-sm">Total Articles</span>
                    </div>
                    <p className="text-3xl font-bold text-white">{totalArticles}</p>
                    <p className="text-xs text-slate-500 mt-1">
                        {publishedArticles.length} published
                    </p>
                </div>

                <div className="glass-dark p-6 rounded-2xl">
                    <div className="flex items-center gap-3 mb-2">
                        <Eye className="w-5 h-5 text-neon-blue" />
                        <span className="text-slate-400 text-sm">Total Views</span>
                    </div>
                    <p className="text-3xl font-bold text-white">{totalViews.toLocaleString()}</p>
                    <p className="text-xs text-slate-500 mt-1">
                        {Math.round(totalViews / publishedArticles.length || 0)} avg/article
                    </p>
                </div>

                <div className="glass-dark p-6 rounded-2xl">
                    <div className="flex items-center gap-3 mb-2">
                        <Zap className="w-5 h-5 text-neon-green" />
                        <span className="text-slate-400 text-sm">This Week</span>
                    </div>
                    <p className="text-3xl font-bold text-white">{articlesThisWeek}</p>
                    <p className="text-xs text-slate-500 mt-1">
                        {(articlesThisWeek / 7).toFixed(1)} per day
                    </p>
                </div>

                <div className="glass-dark p-6 rounded-2xl">
                    <div className="flex items-center gap-3 mb-2">
                        <DollarSign className="w-5 h-5 text-neon-pink" />
                        <span className="text-slate-400 text-sm">AI Cost</span>
                    </div>
                    <p className="text-3xl font-bold text-white">${totalAICost.toFixed(2)}</p>
                    <p className="text-xs text-slate-500 mt-1">
                        OpenRouter free models
                    </p>
                </div>
            </div>

            {/* AI Provider Comparison */}
            <div className="glass-dark p-8 rounded-2xl">
                <h2 className="text-2xl font-bold text-white mb-6">AI Provider Performance</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-white font-semibold">OpenRouter Free</span>
                            <span className="text-cyan-400">{providerStats.openrouter} articles</span>
                        </div>
                        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-cyan-500 to-teal-500"
                                style={{ width: `${(providerStats.openrouter / totalArticles) * 100}%` }}
                            />
                        </div>
                        <div className="flex justify-between text-sm text-slate-400">
                            <span>Avg Views: {providerPerformance.openrouter.toLocaleString()}</span>
                            <span>Cost: $0.00</span>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-white font-semibold">Legacy AI Labels</span>
                            <span className="text-slate-400">{providerStats.legacy} articles</span>
                        </div>
                        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-slate-500 to-slate-400"
                                style={{ width: `${(providerStats.legacy / totalArticles) * 100}%` }}
                            />
                        </div>
                        <div className="flex justify-between text-sm text-slate-400">
                            <span>Existing historical articles</span>
                            <span>Not used for new writing</span>
                        </div>
                    </div>
                </div>

                {/* Winner Badge */}
                <div className="p-4 rounded-xl bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30">
                    <div className="flex items-center gap-3">
                        <TrendingUp className="w-6 h-6 text-yellow-500" />
                        <div>
                            <p className="text-white font-semibold">Best Performer</p>
                            <p className="text-sm text-slate-300">
                                OpenRouter Free with {providerPerformance.openrouter.toLocaleString()} avg views/article
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Top Performing Articles */}
            <div className="glass-dark p-8 rounded-2xl">
                <h2 className="text-2xl font-bold text-white mb-6">Top 10 Articles</h2>

                <div className="space-y-3">
                    {topArticles.map((article: any, index: number) => (
                        <div key={article.slug} className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                            <div className="text-2xl font-bold text-slate-600 w-8">
                                #{index + 1}
                            </div>
                            <div className="flex-1">
                                <h3 className="text-white font-semibold line-clamp-1">
                                    {article.title}
                                </h3>
                                <div className="flex items-center gap-4 text-sm text-slate-400 mt-1">
                                    <span className="capitalize">{article.generatedBy || 'manual'}</span>
                                    <span>•</span>
                                    <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-xl font-bold text-white">
                                    {(article.viewCount || 0).toLocaleString()}
                                </p>
                                <p className="text-xs text-slate-400">views</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Content Velocity Chart */}
            <div className="glass-dark p-8 rounded-2xl">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                    <Calendar className="w-6 h-6" />
                    Content Velocity
                </h2>

                <div className="grid grid-cols-7 gap-2">
                    {[...Array(7)].map((_, i) => {
                        const date = new Date(now.getTime() - (6 - i) * 24 * 60 * 60 * 1000);
                        const dayArticles = publishedArticles.filter((a: any) => {
                            const pubDate = new Date(a.publishedAt);
                            return pubDate.toDateString() === date.toDateString();
                        }).length;

                        return (
                            <div key={i} className="text-center">
                                <div className="h-32 flex items-end justify-center mb-2">
                                    <div
                                        className="w-full bg-gradient-to-t from-purple-500 to-pink-500 rounded-t-lg"
                                        style={{
                                            height: `${(dayArticles / Math.max(...Array(7).fill(0).map((_, j) => {
                                                const d = new Date(now.getTime() - (6 - j) * 24 * 60 * 60 * 1000);
                                                return publishedArticles.filter((a: any) =>
                                                    new Date(a.publishedAt).toDateString() === d.toDateString()
                                                ).length;
                                            }))) * 100}%`
                                        }}
                                    />
                                </div>
                                <p className="text-xs text-slate-400">
                                    {date.toLocaleDateString('en-US', { weekday: 'short' })}
                                </p>
                                <p className="text-sm font-bold text-white">{dayArticles}</p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
