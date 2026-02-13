import { BarChart3, FileText, Key, Settings, Lightbulb, TrendingUp, AlertCircle, Activity, Globe, Zap, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { getAdminArticlesAction } from '@/app/actions/blog-actions';
import { suggestArticleTopicsAction, analyzeContentGapsAction } from '@/app/actions/ai-recommendations-actions';
import { getDashboardStatsAction, getRecentActivityLogsAction } from '@/app/actions/admin-actions';

export default async function AdminDashboard() {
    const articles = await getAdminArticlesAction(50, 'all');
    const publishedArticles = articles.filter((a: any) => a.status === 'published');

    // Get real stats from dashboard action
    const stats = await getDashboardStatsAction();
    const activityLogs = await getRecentActivityLogsAction(6);

    // Get AI-powered recommendations
    const topicSuggestions = await suggestArticleTopicsAction(5);
    const contentGaps = await analyzeContentGapsAction();

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">WKTrend Dashboard</h1>
                <p className="text-slate-400">Manage your global trending network</p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="glass-dark p-6 rounded-2xl border-l-4 border-neon-purple shadow-neon-purple/5">
                    <div className="flex items-center gap-3 mb-2">
                        <FileText className="w-5 h-5 text-neon-purple" />
                        <span className="text-slate-400 text-sm">Total Articles</span>
                    </div>
                    <p className="text-3xl font-bold text-white">{stats.totalArticles}</p>
                    <p className="text-xs text-slate-500 mt-1">{publishedArticles.length} published</p>
                </div>

                <div className="glass-dark p-6 rounded-2xl border-l-4 border-neon-blue shadow-neon-blue/5">
                    <div className="flex items-center gap-3 mb-2">
                        <Zap className="w-5 h-5 text-neon-blue" />
                        <span className="text-slate-400 text-sm">Total Videos</span>
                    </div>
                    <p className="text-3xl font-bold text-white">{stats.totalVideos.toLocaleString()}</p>
                    <p className="text-xs text-slate-500 mt-1">Tracked across regions</p>
                </div>

                <div className="glass-dark p-6 rounded-2xl border-l-4 border-neon-green shadow-neon-green/5">
                    <div className="flex items-center gap-3 mb-2">
                        <TrendingUp className="w-5 h-5 text-neon-green" />
                        <span className="text-slate-400 text-sm">Aggregate Views</span>
                    </div>
                    <p className="text-3xl font-bold text-white">{stats.totalViews.toLocaleString()}</p>
                    <p className="text-xs text-slate-500 mt-1">Across all content types</p>
                </div>

                <div className="glass-dark p-6 rounded-2xl border-l-4 border-neon-pink shadow-neon-pink/5">
                    <div className="flex items-center gap-3 mb-2">
                        <Globe className="w-5 h-5 text-neon-pink" />
                        <span className="text-slate-400 text-sm">Active Regions</span>
                    </div>
                    <p className="text-3xl font-bold text-white">{stats.activeRegions}</p>
                    <p className="text-xs text-slate-500 mt-1">Global coverage</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* AI Recommendations (Left/Middle Column) */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="glass-dark p-8 rounded-2xl h-full border border-white/5">
                        <div className="flex items-center gap-3 mb-6">
                            <Lightbulb className="w-6 h-6 text-yellow-500" />
                            <div>
                                <h2 className="text-2xl font-bold text-white">Content Recommendations</h2>
                                <p className="text-sm text-slate-400">AI-powered suggestions for your next articles</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Topic Suggestions */}
                            <div className="space-y-3">
                                <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                                    <TrendingUp className="w-4 h-4 text-neon-blue" />
                                    Trending Topics
                                </h3>
                                {topicSuggestions.slice(0, 3).map((suggestion, index) => (
                                    <div key={index} className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/5">
                                        <div className="flex items-start justify-between mb-2">
                                            <h4 className="text-white font-semibold flex-1 leading-tight">{suggestion.topic}</h4>
                                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 ml-2 font-bold">
                                                {suggestion.trendingScore}%
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-400 mb-2 line-clamp-2">{suggestion.reason}</p>
                                        <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                                            <span className="capitalize">{suggestion.suggestedProvider}</span>
                                            <span>•</span>
                                            <span>{suggestion.region}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Content Gaps */}
                            <div className="space-y-3">
                                <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4 text-neon-pink" />
                                    Content Gaps
                                </h3>
                                {contentGaps.slice(0, 3).map((gap, index) => (
                                    <div key={index} className="p-4 rounded-xl bg-white/5 border border-white/5">
                                        <div className="flex items-center justify-between mb-2">
                                            <h4 className="text-white font-semibold">{gap.category}</h4>
                                            <span className="text-xs text-slate-400">{gap.articleCount} articles</span>
                                        </div>
                                        <p className="text-xs text-slate-400">{gap.recommendation}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap gap-4">
                            <Link
                                href="/admin/content/generate"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-primary text-white font-bold transition-all shadow-lg hover:shadow-neon-purple/20"
                            >
                                <Lightbulb className="w-4 h-4" />
                                Generate Article
                            </Link>
                            <Link
                                href="/admin/scrapers"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold transition-all border border-white/10"
                            >
                                <Zap className="w-4 h-4" />
                                Trigger Scrapers
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Activity Logs (Right Column) */}
                <div className="glass-dark p-8 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-3 mb-6">
                        <Activity className="w-6 h-6 text-neon-blue" />
                        <div>
                            <h2 className="text-2xl font-bold text-white">Recent Activity</h2>
                            <p className="text-sm text-slate-400">What's happening on WKTrend</p>
                        </div>
                    </div>

                    <div className="space-y-6 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[1px] before:bg-white/10">
                        {activityLogs.length === 0 ? (
                            <div className="text-slate-500 text-sm italic">No recent activities recorded.</div>
                        ) : (
                            activityLogs.map((log) => (
                                <div key={log.id} className="relative pl-8">
                                    <div className={`absolute left-0 top-1 w-4 h-4 rounded-full border-2 border-[#0f172a] shadow-sm ${log.level === 'success' ? 'bg-green-500' :
                                            log.level === 'warning' ? 'bg-yellow-500' :
                                                log.level === 'error' ? 'bg-red-500' : 'bg-blue-500'
                                        }`} />
                                    <p className="text-sm font-semibold text-white leading-tight">{log.action}</p>
                                    <p className="text-xs text-slate-400 mt-1 line-clamp-1">{log.description}</p>
                                    <p className="text-[10px] text-slate-500 mt-1 font-mono uppercase">
                                        {new Date(log.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>

                    <Link href="/admin/analytics/content" className="block w-full text-center mt-8 text-xs text-slate-400 hover:text-white transition-colors">
                        View all activity logs →
                    </Link>
                </div>
            </div>

            {/* Quick Actions Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {[
                    { name: 'Articles', href: '/admin/content', icon: FileText, color: 'text-neon-purple' },
                    { name: 'Comments', href: '/admin/comments', icon: MessageSquare, color: 'text-neon-blue' },
                    { name: 'Analytics', href: '/admin/analytics/content', icon: BarChart3, color: 'text-neon-green' },
                    { name: 'Scrapers', href: '/admin/scrapers', icon: Zap, color: 'text-yellow-400' },
                    { name: 'Keys', href: '/admin/api-keys', icon: Key, color: 'text-neon-pink' },
                    { name: 'Settings', href: '/admin/settings', icon: Settings, color: 'text-slate-400' },
                ].map((action) => (
                    <Link
                        key={action.name}
                        href={action.href}
                        className="glass-dark p-4 rounded-2xl hover:bg-white/10 transition-all group text-center border border-white/5"
                    >
                        <action.icon className={`w-6 h-6 mx-auto mb-2 ${action.color} group-hover:scale-110 transition-transform`} />
                        <span className="text-xs font-bold text-white">{action.name}</span>
                    </Link>
                ))}
            </div>
        </div>
    );
}
