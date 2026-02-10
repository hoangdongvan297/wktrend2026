'use server';

import { unstable_cache } from 'next/cache';
import { getYouTubeAPI } from '@/lib/youtube-api';

// Internal function to fetch music data
async function fetchMusicData(regionCode: string, genre: string) {
    const api = getYouTubeAPI();

    // Calculate date 30 days ago to ensure freshness
    const date = new Date();
    date.setDate(date.getDate() - 30);
    const publishedAfter = date.toISOString();

    // If genre is 'all', search for 'music'
    const query = genre === 'all' ? 'music' : `${genre} music`;

    let searchResults = [];
    try {
        searchResults = await api.searchVideos(query, 100, regionCode, '10', publishedAfter);
    } catch (searchError) {
        console.error('Search API failed:', searchError);
        return [];
    }

    const videoIds = searchResults.map(item => item.id?.videoId).filter(Boolean) as string[];

    if (videoIds.length === 0) return [];

    try {
        return await api.getVideoDetails(videoIds);
    } catch (e) {
        console.warn('Failed to fetch video details for search results', e);
        return [];
    }
}

export async function getYouTubeMusicChartsAction(regionCode: string = 'US', genre: string = 'all') {
    try {
        // Dynamic cache key to prevent cross-region/genre collisions
        const videos = await unstable_cache(
            async () => fetchMusicData(regionCode, genre),
            ['youtube-music-data-v7', regionCode, genre],
            { revalidate: 3600 }
        )();

        // Enrich with Channel Avatars
        const channelIds = videos.map((v: any) => v.snippet?.channelId).filter(Boolean);
        const api = getYouTubeAPI();

        let avatarMap: Record<string, string> = {};
        try {
            if (channelIds.length > 0) {
                const channels = await api.getChannelDetails(channelIds);
                channels.forEach((c: any) => {
                    if (c.id && c.snippet?.thumbnails?.default?.url) {
                        avatarMap[c.id] = c.snippet.thumbnails.default.url;
                    }
                });
            }
        } catch (err) {
            console.warn('Failed to fetch avatars for music chart:', err);
        }

        const enrichedVideos = videos.map((v: any) => ({
            ...v,
            channelAvatar: v.snippet?.channelId ? avatarMap[v.snippet.channelId] : null
        }));

        return { videos: enrichedVideos, error: null };
    } catch (error) {
        console.error('Error fetching YouTube Music Charts:', error);
        return { videos: [], error: 'Failed to fetch music charts.' };
    }
}
