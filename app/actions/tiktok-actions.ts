'use server';

import { getTikTokTrends, getTrendingHashtags, getTrendingMusic } from '@/lib/tiktok-service';

export async function getTikTokTrendsAction(region: string = 'VN', count: number = 20) {
    try {
        const videos = await getTikTokTrends(count, region);
        return { videos, error: null };
    } catch (error) {
        console.error('Error fetching TikTok trends:', error);
        return { videos: [], error: 'Failed to fetch trending videos' };
    }
}

export async function getTikTokHashtagsAction(region: string = 'US', count: number = 20) {
    try {
        const hashtags = await getTrendingHashtags(count, region);
        return { hashtags, error: null };
    } catch (error) {
        return { hashtags: [], error: 'Failed to fetch hashtags' };
    }
}

export async function getTikTokMusicAction(region: string = 'US', count: number = 20) {
    try {
        const music = await getTrendingMusic(count, region);
        return { music, error: null };
    } catch (error) {
        return { music: [], error: 'Failed to fetch music' };
    }
}
