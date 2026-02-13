'use server';

import { getSpotifyTopTracks } from '@/lib/spotify-api';

export interface SpotifyTrack {
    id: string;
    rank: number;
    previousRank: number;
    name: string;
    artist: string;
    image: string;
    url: string;
    popularity: number;
    followers?: string;
    album?: string;
    duration?: string;
}

export async function getSpotifyRankingsAction(): Promise<{ tracks: SpotifyTrack[]; error: string | null }> {
    try {
        const tracks = await getSpotifyTopTracks();
        return { tracks, error: null };
    } catch (error) {
        console.error('Error fetching Spotify rankings:', error);
        return { tracks: [], error: 'Failed to fetch Spotify rankings.' };
    }
}
