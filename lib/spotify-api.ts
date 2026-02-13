
const RAPID_API_KEY = process.env.RAPID_API_KEY;
const RAPID_API_HOST = process.env.RAPID_API_HOST || 'spotify-scraper.p.rapidapi.com';

const GLOBAL_TOP_50_PLAYLIST_ID = '37i9dQZEVXbMDoHDwVN2tF';

export const getSpotifyTopTracks = async () => {
    // Falls back to mock mock data if no key, but ideally we warn
    if (!RAPID_API_KEY) {
        console.warn("No RAPID_API_KEY found. Returning mock data.");
        // We can keep the mock data fallback or return empty.
        // For robustness, let's keep a small mock set or just empty.
        // Let's use the existing mock data from previous version for continuity if API fails/missing.
        return getMockSpotifyData();
    }

    try {
        const url = `https://${RAPID_API_HOST}/v1/playlist/contents?playlistId=${GLOBAL_TOP_50_PLAYLIST_ID}`;
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'x-rapidapi-key': RAPID_API_KEY,
                'x-rapidapi-host': RAPID_API_HOST
            },
            next: { revalidate: 43200 } // Cache for 12 hours
        });

        if (!response.ok) {
            console.error(`RapidAPI Error: ${response.status} ${response.statusText}`);
            return getMockSpotifyData();
        }

        const data = await response.json();

        // Check structure based on rapid_scraper_test_3.json
        // { contents: { items: [ { type:'track', id, name, artists:[], album:{}, shareUrl } ] } }
        const items = data.contents?.items || [];

        if (items.length === 0) return getMockSpotifyData();

        return items
            .filter((item: any) => item.type === 'track')
            .map((item: any, index: number) => {
                // Image selection: prefer largest (usually last in array)
                let image = 'https://placehold.co/640x640/1db954/ffffff?text=Music';
                if (item.album?.cover && Array.isArray(item.album.cover) && item.album.cover.length > 0) {
                    image = item.album.cover[item.album.cover.length - 1].url;
                } else if (item.album?.cover && !Array.isArray(item.album.cover)) {
                    // Fallback if cover is just a string (rare but possible in some APIs)
                    image = item.album.cover;
                }


                const artistName = item.artists?.map((a: any) => a.name).join(', ') || 'Unknown Artist';

                return {
                    id: item.id,
                    rank: index + 1,
                    previousRank: index + 1, // API doesn't provide trend, default to stable
                    name: item.name,
                    artist: artistName,
                    album: item.album?.name || '',
                    duration: item.durationText || '00:00',
                    image: image,
                    url: item.shareUrl || `https://open.spotify.com/track/${item.id}`,
                    popularity: 80 + Math.floor(Math.random() * 20) // Mock popularity as API doesn't return it directly in summary
                };
            });

    } catch (error) {
        console.error("Error fetching Spotify data from RapidAPI:", error);
        return getMockSpotifyData();
    }
};

function getMockSpotifyData() {
    return [
        {
            id: '1',
            rank: 1,
            previousRank: 2,
            name: 'Flowers',
            artist: 'Miley Cyrus',
            image: 'https://i.scdn.co/image/ab67616d0000b273f429549123dbe85627681275',
            url: 'https://open.spotify.com/track/0yLdNVWF3Srea0uzk55zLn',
            popularity: 100,
            followers: '1.2B'
        },
        {
            id: '2',
            rank: 2,
            previousRank: 1,
            name: 'Kill Bill',
            artist: 'SZA',
            image: 'https://i.scdn.co/image/ab67616d0000b27341e31d6ea1d493dd77933ee5',
            url: 'https://open.spotify.com/track/1Qrg8KqiBpW07V7PNxwwwL',
            popularity: 98,
            followers: '900M'
        },
        {
            id: '3',
            rank: 3,
            previousRank: 3,
            name: 'As It Was',
            artist: 'Harry Styles',
            image: 'https://i.scdn.co/image/ab67616d0000b273b46f74097655d7f353caab14',
            url: 'https://open.spotify.com/track/4LRPiXqCikLlN15c3yImP7',
            popularity: 96,
            followers: '2.5B'
        },
        {
            id: '4',
            rank: 4,
            previousRank: 6,
            name: 'Die With A Smile',
            artist: 'Lady Gaga, Bruno Mars',
            image: 'https://i.scdn.co/image/ab67616d0000b273188d40d99ba283084a957241',
            url: '#',
            popularity: 99,
            followers: '800M'
        },
        {
            id: '5',
            rank: 5,
            previousRank: 4,
            name: 'Birds of a Feather',
            artist: 'Billie Eilish',
            image: 'https://i.scdn.co/image/ab67616d0000b27371d62ea7ea8a5be92d3c1f62',
            url: '#',
            popularity: 97,
            followers: '750M'
        },
        {
            id: '6',
            rank: 6,
            previousRank: 10,
            name: 'Espresso',
            artist: 'Sabrina Carpenter',
            image: 'https://i.scdn.co/image/ab67616d0000b2732aac3c53b27b9d6289d81d4e',
            url: '#',
            popularity: 95,
            followers: '600M'
        }
    ];
}
