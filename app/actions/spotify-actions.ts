'use server';

import { getSpotifyTopTracks } from '@/lib/spotify-api';

export async function getSpotifyRankingsAction() {
    try {
        const tracks = await getSpotifyTopTracks();
        return { tracks, error: null };
    } catch (error) {
        console.error('Error fetching Spotify rankings:', error);
        return { tracks: [], error: 'Failed to fetch Spotify rankings.' };
    }
}
