import { Suspense } from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';



import VideoPlayer from '@/components/VideoPlayer';
import { VelocityChart, RegionalComparison, CommentSection } from '@/components/ClientVideoComponents';
import AdUnit from '@/components/AdUnit';

import { Eye, ThumbsUp, MessageCircle, TrendingUp, Clock, Calendar, Play } from 'lucide-react';
import RelatedVideos from '@/components/RelatedVideos';
import RelatedArticlesWrapper from '@/components/RelatedArticlesWrapper';
import { getYouTubeAPI } from '@/lib/youtube-api';
import { getVideoDetailsAction, getVideoAnalyticsAction, getVideoRegionalAction } from '@/app/actions/video-actions';
import { SUPPORTED_REGIONS, getCategoryById } from '@/config/regions';
import { generateVideoSchema } from '@/lib/metadata';
import StructuredData from '@/components/StructuredData';

// Helper to fetch real data or fallback to mock
const getVideoData = async (videoId: string, searchParams?: { title?: string; channel?: string; published?: string; region?: string; rank?: string }) => {
    try {
        console.log(`🎬 Fetching detailed intelligence for: ${videoId}`);
        const regionCode = searchParams?.region || 'US';

        // Parallel fetch for details, history and regional presence
        const [detailsRes, analyticsRes, regionalRes] = await Promise.all([
            getVideoDetailsAction(videoId),
            getVideoAnalyticsAction(videoId, regionCode),
            getVideoRegionalAction(videoId)
        ]);

        const video = detailsRes.video;

        if (video) {
            const viewCount = Number(video.statistics?.viewCount) || 0;
            const trendingRank = Number(searchParams?.rank) || 1;

            // 1. Calculate real velocity or use current estimate
            const estimatedVelocity = Math.floor(viewCount / 24);

            // 2. Format Real Velocity History
            const velocityHistory = analyticsRes.history && analyticsRes.history.length > 0
                ? analyticsRes.history.map((h: any) => ({
                    time: new Date(h.scrapedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    viewCount: h.viewCount,
                    velocity: h.velocityScore || 0
                }))
                : [
                    { time: 'Initial', viewCount: Math.floor(viewCount * 0.8), velocity: Math.floor(estimatedVelocity * 0.9) },
                    { time: 'Now', viewCount, velocity: estimatedVelocity },
                ];

            // 3. Format Real Regional Data
            const regionalPresence = regionalRes.regionalData || [];
            const regionalData = regionalPresence.map((rd: any) => {
                const regConfig = SUPPORTED_REGIONS.find(r => r.code === rd.regionCode);
                return {
                    region: regConfig?.name || rd.regionCode,
                    flag: regConfig?.flag || '🌍',
                    rank: rd.trendingRank || 0,
                    views: rd.viewCount,
                    trending: true
                };
            }).sort((a: any, b: any) => a.rank - b.rank);

            // 4. Get Category Info
            const categoryId = video.snippet?.categoryId || '0';
            const category = getCategoryById(categoryId);

            return {
                videoId,
                title: video.snippet?.title || 'Unknown Video',
                description: video.snippet?.description || '',
                channelTitle: video.snippet?.channelTitle || 'Unknown Channel',
                channelId: video.snippet?.channelId || '',
                channelAvatar: (video as any).channelAvatar || '', // Cast to any because we added it in action
                thumbnail: video.snippet?.thumbnails?.maxres?.url || video.snippet?.thumbnails?.high?.url || '',
                viewCount,
                likeCount: Number(video.statistics?.likeCount) || 0,
                commentCount: Number(video.statistics?.commentCount) || 0,
                subscriberCount: (video as any).channelSubscriberCount || '0',
                publishedAt: video.snippet?.publishedAt || new Date().toISOString(),
                duration: video.contentDetails?.duration || '00:00',
                categoryId,
                categoryName: category?.name || 'General',
                tags: video.snippet?.tags || [],
                trendingRank,
                regionCode,
                velocityScore: (video as any).velocityScore || estimatedVelocity,
                velocityHistory,
                regionalData: regionalData.length > 0 ? regionalData : [{
                    region: SUPPORTED_REGIONS.find(r => r.code === regionCode)?.name || regionCode,
                    flag: SUPPORTED_REGIONS.find(r => r.code === regionCode)?.flag || '🌍',
                    rank: trendingRank,
                    views: viewCount,
                    trending: true
                }],
            };
        } else {
            console.warn(`⚠️ No video found for ID ${videoId} in API response.`);
        }
    } catch (error) {
        console.error('❌ Error fetching video complex details:', error);
        // Fallback will be returned below
    }

    // Fallback Mock Data using Search Params if available
    return {
        videoId: videoId, // Keep original ID to ensure correct playback
        title: searchParams?.title || 'Video Details Unavailable',
        description: 'We could not fetch the full details for this video, but you can still watch it above.',
        channelTitle: searchParams?.channel || 'Unknown Channel',
        channelId: '',
        channelAvatar: '',
        thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        viewCount: 0,
        likeCount: 0,
        commentCount: 0,
        subscriberCount: '0',
        publishedAt: searchParams?.published || new Date().toISOString(),
        duration: '00:00',
        categoryId: '0',
        categoryName: 'General',
        tags: ['trending'],
        trendingRank: 1,
        regionCode: 'US',
        velocityScore: 0,
        velocityHistory: [],
        regionalData: [],
    };
};

interface Props {
    params: Promise<{
        slug: string;
    }>;
    searchParams: Promise<{
        title?: string;
        channel?: string;
        published?: string;
    }>;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
    const params = await props.params;
    const searchParams = await props.searchParams;

    // Extract videoId from slug (last part after dash)
    // Extract videoId from slug (last 11 chars standard YouTube ID)
    const videoId = params.slug.slice(-11);

    let video;
    try {
        video = await getVideoData(videoId, searchParams);
    } catch (e) {
        console.error("Critical error fetching video data:", e);
        // Return minimal fallback to prevent crash
        video = {
            videoId,
            title: 'Video Unavailable',
            description: 'Unable to load video details.',
            channelTitle: 'Unknown',
            channelAvatar: '',
            thumbnail: '',
            viewCount: 0,
            likeCount: 0,
            commentCount: 0,
            subscriberCount: '0',
            publishedAt: new Date().toISOString(),
            duration: '00:00',
            categoryId: '0',
            categoryName: 'General',
            tags: [],
            trendingRank: 0,
            regionCode: 'US',
            velocityScore: 0,
            velocityHistory: [],
            regionalData: []
        };
    }

    return {
        title: `${video.title} - TrendzWorld`,
        description: video.description.substring(0, 160),
        openGraph: {
            title: video.title,
            description: video.description.substring(0, 160),
            images: [video.thumbnail],
        },
    };
}

// Helper component for Article Loading State
function ArticlesSkeleton() {
    return (
        <div className="bg-white/60 backdrop-blur-md border border-gray-200 rounded-2xl p-6 animate-pulse">
            <div className="h-6 w-32 bg-gray-200 rounded mb-4"></div>
            <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-3">
                        <div className="w-24 aspect-video bg-gray-200 rounded-md"></div>
                        <div className="flex-1 space-y-2">
                            <div className="h-4 bg-gray-200 rounded w-full"></div>
                            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default async function VideoDetailPage(props: Props) {
    const params = await props.params;
    const searchParams = await props.searchParams;

    // Extract videoId from slug
    // Extract videoId from slug (last 11 chars standard YouTube ID)
    const videoId = params.slug.slice(-11);

    let video;
    try {
        video = await getVideoData(videoId, searchParams);
    } catch (error) {
        console.error('Error loading video page data:', error);
        video = {
            videoId,
            title: searchParams?.title || 'Video Unavailable',
            description: 'Could not load video details due to an API error.',
            channelTitle: searchParams?.channel || 'Unknown Channel',
            channelId: '',
            channelAvatar: '',
            thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
            viewCount: 0,
            likeCount: 0,
            commentCount: 0,
            subscriberCount: '0',
            publishedAt: searchParams?.published || new Date().toISOString(),
            duration: '00:00',
            categoryId: '0',
            categoryName: 'General',
            tags: [],
            trendingRank: 0,
            regionCode: 'US',
            velocityScore: 0,
            velocityHistory: [],
            regionalData: []
        };
    }
    // REMOVED await getRecentArticles() - Now using Suspense wrapper

    const formatNumber = (num: number): string => {
        if (num >= 1000000) {
            return `${(num / 1000000).toFixed(1)}M`;
        }
        if (num >= 1000) {
            return `${(num / 1000).toFixed(1)}K`;
        }
        return num.toString();
    };

    const formatDuration = (duration: string): string => {
        if (!duration) return '00:00';
        const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
        if (!match) return '00:00';

        const hours = parseInt(match[1] || '0');
        const minutes = parseInt(match[2] || '0');
        const seconds = parseInt(match[3] || '0');

        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const formatDate = (dateString: string): string => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <div className="min-h-screen text-gray-900 selection:bg-red-500/30">
            <StructuredData
                data={generateVideoSchema({
                    title: video.title,
                    description: video.description.substring(0, 150),
                    videoId: video.videoId,
                    thumbnailUrl: video.thumbnail,
                    uploadDate: video.publishedAt,
                    views: video.viewCount,
                    duration: video.duration,
                })}
            />
            <div className="container-custom py-8">
                {/* Header Ad */}
                <div className="mb-8">
                    <AdUnit slot="header" />
                </div>

                {/* Breadcrumb */}
                <nav className="mb-6 text-sm font-medium">
                    <a href="/" className="text-gray-500 hover:text-red-600 transition-colors">
                        Home
                    </a>
                    <span className="text-gray-300 mx-2">/</span>
                    <span className="text-gray-900">Video</span>
                </nav>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Video Player */}
                        <VideoPlayer videoId={video.videoId} />

                        {/* Trending Badge & Title */}
                        <div>
                            <div className="flex items-center gap-3 mb-3">
                                <span className="badge badge-trending shadow-md">
                                    🔥 Trending #{video.trendingRank} in US
                                </span>
                                <span className="badge badge-velocity-high shadow-md">
                                    🚀 {formatNumber(video.velocityScore)}/hr
                                </span>
                            </div>

                            <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-4 leading-tight drop-shadow-sm">
                                {video.title}
                            </h1>

                            {/* Channel & Stats */}
                            <div className="flex flex-wrap items-center gap-6 text-gray-600">
                                <div className="flex items-center gap-3">
                                    {video.channelAvatar ? (
                                        <img
                                            src={video.channelAvatar}
                                            alt={video.channelTitle}
                                            className="w-10 h-10 rounded-full shadow-sm border border-white/50 object-cover"
                                        />
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center text-gray-500 font-bold border border-white/50">
                                            {video.channelTitle.charAt(0)}
                                        </div>
                                    )}
                                    <div>
                                        <span className="text-lg font-bold text-gray-900 block leading-tight">
                                            {video.channelTitle}
                                        </span>
                                        <span className="text-xs text-gray-500 font-medium">
                                            {formatNumber(Number(video.subscriberCount))} subscribers
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 text-sm font-medium">
                                    <span className="flex items-center gap-2 bg-white/50 px-3 py-1 rounded-full border border-gray-100 shadow-sm">
                                        <Eye className="w-4 h-4 text-blue-500" />
                                        {formatNumber(video.viewCount)} views
                                    </span>

                                    <span className="flex items-center gap-2 bg-white/50 px-3 py-1 rounded-full border border-gray-100 shadow-sm">
                                        <ThumbsUp className="w-4 h-4 text-red-500" />
                                        {formatNumber(video.likeCount)}
                                    </span>

                                    <span className="flex items-center gap-2 bg-white/50 px-3 py-1 rounded-full border border-gray-100 shadow-sm">
                                        <MessageCircle className="w-4 h-4 text-green-500" />
                                        {formatNumber(video.commentCount)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="glossy-card bg-white/80 backdrop-blur-xl border border-white/60 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                            <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-gray-500" />
                                published {formatDate(video.publishedAt)}
                            </h2>
                            <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                                {video.description}
                            </p>

                            <div className="mt-4 flex flex-wrap gap-2">
                                {video.tags.map((tag: string) => (
                                    <span
                                        key={tag}
                                        className="px-3 py-1 rounded-full bg-gray-100 border border-gray-200 text-sm text-gray-600 hover:bg-gray-200 transition-colors"
                                    >
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Velocity Chart */}
                        <div className="glossy-card bg-white/80 backdrop-blur-xl border border-white/60 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-neon-green" />
                                Growth Velocity
                            </h2>
                            <VelocityChart data={video.velocityHistory} />
                        </div>

                        {/* Regional Comparison */}
                        <div className="glossy-card bg-white/80 backdrop-blur-xl border border-white/60 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                🌍 Trending Across Regions
                            </h2>
                            <RegionalComparison data={video.regionalData} />
                        </div>

                        {/* Comment Section */}
                        <CommentSection videoId={video.videoId} />
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Watch on YouTube - Enhanced */}
                        <div className="glossy-card bg-gradient-to-br from-red-50 to-white backdrop-blur-xl border border-red-100 p-6 shadow-xl shadow-red-100/50 border-l-4 !border-l-[#FF0000] relative overflow-hidden group/card">
                            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                                <Play className="w-24 h-24 text-red-500" />
                            </div>
                            <a
                                href={`https://www.youtube.com/watch?v=${video.videoId}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block relative z-10"
                            >
                                <button className="w-full bg-gradient-to-r from-[#FF0000] to-[#D30000] hover:from-[#D30000] hover:to-[#B20000] text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-red-500/30 shadow-lg shadow-red-500/20 group">
                                    <Play className="w-7 h-7 fill-white group-hover:scale-110 transition-transform" />
                                    <span className="text-lg tracking-wide">Watch on YouTube</span>
                                </button>
                            </a>
                            <p className="text-center text-gray-600 text-sm mt-4 font-medium">
                                Support the creator by watching on the official platform
                            </p>
                        </div>

                        {/* Sidebar Ad */}
                        <AdUnit slot="sidebar" />

                        {/* Quick Stats */}
                        <div className="glossy-card bg-white/80 backdrop-blur-xl border border-white/60 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Stats</h3>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-500 font-medium">Category</span>
                                    <span className="text-gray-900 font-bold">{video.categoryName}</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-gray-500 font-medium">Duration</span>
                                    <span className="text-gray-900 font-bold font-mono text-lg">{formatDuration(video.duration)}</span>
                                </div>

                                {/* Removed duplicate channel info */}

                                <div className="flex items-center justify-between">
                                    <span className="text-gray-500 font-medium">Velocity</span>
                                    <span className="text-emerald-600 font-bold">
                                        {formatNumber(video.velocityScore)}/hr
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-gray-500 font-medium">Like Rate</span>
                                    <span className="text-gray-900 font-bold">
                                        {((video.likeCount / video.viewCount) * 100).toFixed(1)}%
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-gray-500 font-medium">Engagement</span>
                                    <span className="text-gray-900 font-bold">
                                        {((video.commentCount / video.viewCount) * 100).toFixed(2)}%
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Related Trending Videos */}
                        <RelatedVideos currentVideoId={video.videoId} regionCode={video.regionCode} categoryId={video.categoryId} />

                        {/* Related Articles - Suspense Update */}
                        <Suspense fallback={<ArticlesSkeleton />}>
                            <RelatedArticlesWrapper />
                        </Suspense>
                    </div>
                </div>
            </div>
        </div>
    );
}

