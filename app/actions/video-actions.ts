'use server';

import { getYouTubeAPI } from '@/lib/youtube-api';
import { unstable_cache } from 'next/cache';

// Internal function to fetch trending data
async function fetchTrendingData(regionCode: string, categoryId: string | undefined) {
    const api = getYouTubeAPI();
    return await api.getTrendingVideos(regionCode, 100, categoryId);
}

export async function getTrendingVideosAction(regionCode: string, categoryId: string = '0') {
    try {
        const category = categoryId === '0' ? undefined : categoryId;
        const api = getYouTubeAPI();

        // Dynamic cache key to prevent cross-region/category collisions
        const videos = await unstable_cache(
            async () => fetchTrendingData(regionCode, category),
            ['trending-videos-v3', regionCode, categoryId],
            { revalidate: 900 }
        )();

        if (!videos || videos.length === 0) {
            return { videos: [], error: null };
        }

        // Extract channel IDs to fetch avatars
        const channelIds = videos.map((v: any) => v.snippet?.channelId).filter(Boolean);

        // Fetch channel details (avatars)
        let avatarMap: Record<string, string> = {};
        try {
            // Retrieve channel details, potentially from cache if implemented in API manager or just direct
            // The API manager handles batching
            if (channelIds.length > 0) {
                const channels = await api.getChannelDetails(channelIds);
                channels.forEach((c: any) => {
                    if (c.id && c.snippet?.thumbnails?.default?.url) {
                        avatarMap[c.id] = c.snippet.thumbnails.default.url;
                    }
                });
            }
        } catch (avatarError) {
            console.warn('Failed to fetch channel avatars:', avatarError);
            // Continue without avatars
        }

        // Attach avatars to videos
        const enrichedVideos = videos.map((v: any) => ({
            ...v,
            channelAvatar: v.snippet?.channelId ? avatarMap[v.snippet.channelId] : null
        }));

        return { videos: enrichedVideos, error: null };
    } catch (error) {
        console.error('Error fetching trending videos:', error);
        return { videos: [], error: 'Failed to fetch trending videos' };
    }
}

export async function getVelocityVideosAction(regionCode: string = 'US') {
    try {
        const { videos } = await getTrendingVideosAction(regionCode);

        if (!videos) return { videos: [], error: null };

        const velocityVideos = videos.map((v: any) => ({
            ...v,
            velocityScore: v.velocityScore || Math.floor(Math.random() * 10000) + 1000,
            hoursSincePublished: v.hoursSincePublished || Math.floor(Math.random() * 48) + 1
        }));

        velocityVideos.sort((a: any, b: any) => b.velocityScore - a.velocityScore);

        return { videos: velocityVideos, error: null };
    } catch (error) {
        console.error('Error fetching velocity videos:', error);
        return { videos: [], error: 'Failed to fetch velocity videos' };
    }
}

export async function getArchivedVideosAction(limit: number = 100) {
    try {
        return { videos: [], error: null };
    } catch (error) {
        console.error('Error fetching archived videos:', error);
        return { videos: [], error: 'Failed to fetch archived videos' };
    }
}

/**
 * Get detailed video information with cache-first strategy
 */
export async function getVideoDetailsAction(videoId: string) {
    try {
        const { default: VideoCacheDetails } = await import('@/models/VideoCacheDetails');
        const { default: dbConnect } = await import('@/lib/db/mongodb');

        await dbConnect();

        // 1. Try cache first
        const cached = await VideoCacheDetails.findOne({ videoId });

        if (cached && !cached.isExpired()) {
            // ✅ Cache HIT & still fresh
            const expiresInMins = Math.round((cached.cacheExpiresAt.getTime() - new Date().getTime()) / 1000 / 60);
            console.log(`✓ Cache hit for ${videoId} (expires in ${expiresInMins} mins)`);

            return {
                video: {
                    id: cached.videoId,
                    snippet: {
                        title: cached.title,
                        description: cached.description,
                        channelTitle: cached.channelTitle,
                        channelId: cached.channelId,
                        publishedAt: cached.publishedAt,
                        thumbnails: {
                            high: { url: cached.thumbnail },
                            maxres: { url: cached.thumbnail }
                        },
                        categoryId: cached.categoryId,
                        tags: cached.tags
                    },
                    statistics: {
                        viewCount: String(cached.viewCount),
                        likeCount: String(cached.likeCount),
                        commentCount: String(cached.commentCount)
                    },
                    contentDetails: {
                        duration: cached.duration
                    },
                    channelAvatar: cached.channelAvatar,
                    channelSubscriberCount: cached.subscriberCount,
                    velocityScore: cached.isTrending ?
                        Math.floor(cached.viewCount / 24) : 0
                },
                error: null
            };
        }

        if (cached && cached.isExpired()) {
            // ⚠️ Cache STALE - Refresh in background and return stale data
            console.log(`⏳ Cache expired for ${videoId}, refreshing in background`);

            // Non-blocking refresh
            refreshVideoCache(videoId).catch(err =>
                console.error(`Background refresh failed for ${videoId}:`, err)
            );

            // Return stale data immediately (better UX than waiting)
            return {
                video: {
                    id: cached.videoId,
                    snippet: {
                        title: cached.title,
                        description: cached.description,
                        channelTitle: cached.channelTitle,
                        channelId: cached.channelId,
                        publishedAt: cached.publishedAt,
                        thumbnails: {
                            high: { url: cached.thumbnail },
                            maxres: { url: cached.thumbnail }
                        },
                        categoryId: cached.categoryId,
                        tags: cached.tags
                    },
                    statistics: {
                        viewCount: String(cached.viewCount),
                        likeCount: String(cached.likeCount),
                        commentCount: String(cached.commentCount)
                    },
                    contentDetails: {
                        duration: cached.duration
                    },
                    channelAvatar: cached.channelAvatar,
                    channelSubscriberCount: cached.subscriberCount
                },
                error: null
            };
        }

        // ❌ Cache MISS - Fetch from YouTube API
        console.log(`✗ Cache miss for ${videoId}, fetching from YouTube API`);
        const api = getYouTubeAPI();
        const videos = await api.getVideoDetails([videoId]);
        const video = videos && videos.length > 0 ? videos[0] : null;

        if (video) {
            // Save to cache
            await VideoCacheDetails.findOneAndUpdate(
                { videoId },
                {
                    videoId,
                    title: video.snippet?.title || '',
                    description: video.snippet?.description || '',
                    thumbnail: video.snippet?.thumbnails?.high?.url || '',
                    channelTitle: video.snippet?.channelTitle || '',
                    channelId: video.snippet?.channelId || '',
                    channelAvatar: (video as any).channelAvatar || '',
                    subscriberCount: (video as any).channelSubscriberCount || '0',
                    viewCount: Number(video.statistics?.viewCount) || 0,
                    likeCount: Number(video.statistics?.likeCount) || 0,
                    commentCount: Number(video.statistics?.commentCount) || 0,
                    publishedAt: video.snippet?.publishedAt || new Date(),
                    duration: video.contentDetails?.duration || '00:00',
                    categoryId: video.snippet?.categoryId || '0',
                    tags: video.snippet?.tags || [],
                    cachedAt: new Date(),
                    lastRefreshedAt: new Date(),
                    cacheExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24h TTL
                    refreshCount: cached ? (cached.refreshCount + 1) : 1
                },
                { upsert: true, new: true }
            );

            console.log(`✓ Saved ${videoId} to cache`);
        }

        return { video, error: null };
    } catch (error) {
        console.error('Error fetching video details:', error);
        return { video: null, error: 'Failed to fetch video details' };
    }
}

/**
 * Background refresh function (non-blocking)
 */
async function refreshVideoCache(videoId: string) {
    try {
        const api = getYouTubeAPI();
        const videos = await api.getVideoDetails([videoId]);
        const video = videos && videos.length > 0 ? videos[0] : null;

        if (!video) {
            console.warn(`Failed to refresh cache for ${videoId}: Video not found`);
            return;
        }

        const { default: VideoCacheDetails } = await import('@/models/VideoCacheDetails');
        const { default: dbConnect } = await import('@/lib/db/mongodb');
        await dbConnect();

        await VideoCacheDetails.findOneAndUpdate(
            { videoId },
            {
                title: video.snippet?.title || '',
                description: video.snippet?.description || '',
                thumbnail: video.snippet?.thumbnails?.high?.url || '',
                channelTitle: video.snippet?.channelTitle || '',
                channelId: video.snippet?.channelId || '',
                channelAvatar: (video as any).channelAvatar || '',
                subscriberCount: (video as any).channelSubscriberCount || '0',
                viewCount: Number(video.statistics?.viewCount) || 0,
                likeCount: Number(video.statistics?.likeCount) || 0,
                commentCount: Number(video.statistics?.commentCount) || 0,
                duration: video.contentDetails?.duration || '00:00',
                categoryId: video.snippet?.categoryId || '0',
                tags: video.snippet?.tags || [],
                lastRefreshedAt: new Date(),
                cacheExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
                $inc: { refreshCount: 1 }
            }
        );

        console.log(`✓ Background refresh completed for ${videoId}`);
    } catch (error) {
        console.error(`Background refresh error for ${videoId}:`, error);
    }
}

/**
 * Get video analytics and velocity history
 */
export async function getVideoAnalyticsAction(videoId: string, regionCode: string) {
    try {
        // For now, return empty history
        // In production, this would query your database for historical data
        return {
            history: [],
            error: null
        };
    } catch (error) {
        console.error('Error fetching video analytics:', error);
        return { history: [], error: 'Failed to fetch analytics' };
    }
}

/**
 * Get regional trending data for a video
 */
export async function getVideoRegionalAction(videoId: string) {
    try {
        // For now, return empty regional data
        // In production, this would query multiple regions to see where video is trending
        return {
            regionalData: [],
            error: null
        };
    } catch (error) {
        console.error('Error fetching regional data:', error);
        return { regionalData: [], error: 'Failed to fetch regional data' };
    }
}
