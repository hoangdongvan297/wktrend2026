'use server';

import { unstable_cache } from 'next/cache';
import { scrapeAppleMusicPlaylist } from '@/lib/apple-music-scraper';

async function fetchAppleMusicData(region: string) {
    try {
        return await scrapeAppleMusicPlaylist(region);
    } catch (error) {
        console.error('Error in fetchAppleMusicData:', error);
        return [];
    }
}

export async function getAppleMusicChartsAction(region: string) {
    return unstable_cache(
        async () => fetchAppleMusicData(region),
        ['apple-music-charts-v2', region],
        { revalidate: 3600, tags: ['apple-music'] }
    )();
}
