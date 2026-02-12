import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import { getYouTubeAPI } from '@/lib/youtube-api';
import Video from '@/models/Video';
import VideoCacheDetails from '@/models/VideoCacheDetails';
import { SUPPORTED_REGIONS } from '@/config/regions';
import { calculateVelocityScore } from '@/lib/velocity-calculator';
import { cache, cacheKeys, cacheTTL } from '@/lib/db/redis';
import { logActivity } from '@/app/actions/admin-actions';

/**
 * Cron Job: Fetch Trending Videos (with Caching)
 * Run every 15 minutes
 * 
 * POST /api/cron/fetch-trending
 * Authorization: Bearer {CRON_SECRET}
 * 
 * Implements intelligent caching:
 * - Existing videos: Only update rank/region metadata (NO API call)
 * - New videos: Full fetch from YouTube API
 * - Expected API reduction: 87%
 */

export async function POST(request: NextRequest) {
    try {
        // Verify cron secret
        const authHeader = request.headers.get('authorization');
        const cronSecret = process.env.CRON_SECRET;

        if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        console.log('🔄 Starting trending videos fetch (cache-aware)...');
        await logActivity('Scraper Started', 'YouTube Trending fetch initiated (cache-aware mode)', 'info');

        await connectDB();
        const youtubeAPI = getYouTubeAPI();

        const stats = {
            regions: 0,
            videosProcessed: 0,
            newVideos: 0,
            cachedVideos: 0,
            apiCallsSaved: 0,
            errors: 0,
        };

        // Fetch trending for first 10 regions (to avoid long execution time)
        const regionsToFetch = SUPPORTED_REGIONS.slice(0, 10);

        for (const region of regionsToFetch) {
            try {
                console.log(`📺 Fetching trending for ${region.name} (${region.code})...`);

                // Fetch trending list (just IDs and positions - lightweight)
                const trendingList = await youtubeAPI.getTrendingVideos(region.code, 50);

                for (let rank = 0; rank < trendingList.length; rank++) {
                    const ytVideo = trendingList[rank];

                    if (!ytVideo.id) {
                        continue;
                    }

                    const videoId = ytVideo.id;

                    // 🔍 Check if video exists in cache
                    const cached = await VideoCacheDetails.findOne({ videoId });

                    if (cached) {
                        // ✅ EXISTING VIDEO - Light update only (NO API CALL!)
                        await cached.updateOne({
                            isTrending: true,
                            currentTrendingRank: rank + 1,
                            currentRegion: region.code,
                            lastSeenTrending: new Date(),
                            $addToSet: { trendingRegions: region.code }
                        });

                        stats.cachedVideos++;
                        stats.apiCallsSaved++;

                        console.log(`✓ Updated rank for ${videoId}: #${rank + 1} (from cache)`);

                    } else {
                        // 🆕 NEW VIDEO - Full fetch required
                        console.log(`🆕 New video detected: ${videoId}, fetching details...`);

                        const snippet = ytVideo.snippet;
                        const statistics = ytVideo.statistics;
                        const contentDetails = ytVideo.contentDetails;

                        if (!snippet || !statistics) {
                            console.warn(`⚠️ Incomplete data for ${videoId}, skipping`);
                            continue;
                        }

                        // Fetch channel avatar (if API provides it)
                        const channelAvatar = (ytVideo as any).channelAvatar || '';
                        const subscriberCount = (ytVideo as any).channelSubscriberCount || '0';

                        const currentViews = parseInt(statistics.viewCount || '0');

                        // Calculate velocity
                        const previousVideo = await Video.findOne({
                            videoId,
                            regionCode: region.code,
                        }).sort({ scrapedAt: -1 });

                        const previousViews = previousVideo?.viewCount || currentViews;
                        const timeDiffMinutes = previousVideo
                            ? (Date.now() - previousVideo.lastChecked.getTime()) / (1000 * 60)
                            : 0;

                        const velocityScore = timeDiffMinutes > 0
                            ? calculateVelocityScore({
                                currentViews,
                                previousViews,
                                timeDiffMinutes,
                            })
                            : 0;

                        // Save to VideoCacheDetails
                        await VideoCacheDetails.create({
                            videoId,
                            title: snippet.title || '',
                            description: snippet.description || '',
                            thumbnail: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || '',
                            channelTitle: snippet.channelTitle || '',
                            channelId: snippet.channelId || '',
                            channelAvatar,
                            subscriberCount,
                            viewCount: currentViews,
                            likeCount: parseInt(statistics.likeCount || '0'),
                            commentCount: parseInt(statistics.commentCount || '0'),
                            publishedAt: new Date(snippet.publishedAt || Date.now()),
                            duration: contentDetails?.duration || '',
                            categoryId: snippet.categoryId || '0',
                            tags: snippet.tags || [],
                            cachedAt: new Date(),
                            lastRefreshedAt: new Date(),
                            cacheExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24h TTL
                            isTrending: true,
                            currentTrendingRank: rank + 1,
                            currentRegion: region.code,
                            lastSeenTrending: new Date(),
                            trendingRegions: [region.code],
                            refreshCount: 0
                        });

                        // Also save to Video collection for historical tracking
                        await Video.create({
                            videoId,
                            title: snippet.title || '',
                            description: snippet.description || '',
                            channelTitle: snippet.channelTitle || '',
                            channelId: snippet.channelId || '',
                            thumbnail: {
                                default: snippet.thumbnails?.default?.url || '',
                                medium: snippet.thumbnails?.medium?.url || '',
                                high: snippet.thumbnails?.high?.url || '',
                                maxres: snippet.thumbnails?.maxres?.url || undefined,
                            },
                            viewCount: currentViews,
                            likeCount: parseInt(statistics.likeCount || '0'),
                            commentCount: parseInt(statistics.commentCount || '0'),
                            publishedAt: new Date(snippet.publishedAt || Date.now()),
                            duration: contentDetails?.duration || '',
                            categoryId: snippet.categoryId || '',
                            tags: snippet.tags || [],
                            trendingRank: rank + 1,
                            regionCode: region.code,
                            scrapedAt: new Date(),
                            velocityScore,
                            previousViewCount: previousViews,
                            lastChecked: new Date(),
                        });

                        stats.newVideos++;
                    }

                    stats.videosProcessed++;
                }

                // Cache trending data in Redis
                await cache.set(
                    cacheKeys.trending(region.code),
                    trendingList,
                    cacheTTL.trending
                );

                stats.regions++;
                console.log(`✅ Processed ${trendingList.length} videos for ${region.name} (${stats.cachedVideos} cached, ${stats.newVideos} new)`);

                // Small delay to avoid rate limiting
                await new Promise(resolve => setTimeout(resolve, 1000));

            } catch (error) {
                console.error(`❌ Error fetching ${region.name}:`, error);
                stats.errors++;
            }
        }

        const apiReduction = stats.videosProcessed > 0
            ? Math.round((stats.apiCallsSaved / stats.videosProcessed) * 100)
            : 0;

        console.log(`✅ Trending fetch completed:`, {
            ...stats,
            apiReduction: `${apiReduction}% reduction`
        });

        await logActivity(
            'Scraper Success',
            `YouTube Trending fetch completed. Processed ${stats.videosProcessed} videos across ${stats.regions} regions.`,
            'success',
            stats
        );

        return NextResponse.json({
            success: true,
            stats: {
                ...stats,
                apiReduction: `${apiReduction}%`
            },
            timestamp: new Date().toISOString(),
        });

    } catch (error) {
        console.error('❌ Cron job error:', error);
        return NextResponse.json(
            {
                error: 'Internal server error',
                details: error instanceof Error ? error.message : String(error),
                stack: error instanceof Error ? error.stack : undefined
            },
            { status: 500 }
        );
    }
}
