
import { getSpotifyTopTracks } from './lib/spotify-api';

async function test() {
    console.log('Testing Spotify RapidAPI...');
    try {
        const tracks = await getSpotifyTopTracks();
        console.log(`Found ${tracks.length} tracks.`);
        if (tracks.length > 0) {
            console.log('First track:', JSON.stringify(tracks[0], null, 2));
            if (tracks[0].artist === 'Unknown Artist') {
                console.warn('Warning: Artist is Unknown');
            } else {
                console.log('Success: Artist found:', tracks[0].artist);
            }
        }
    } catch (e) {
        console.error('Error:', e);
    }
}

test();
