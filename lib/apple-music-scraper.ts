import * as cheerio from 'cheerio';

export interface AppleMusicTrack {
    rank: number;
    id: string;
    title: string;
    artist: string;
    album: string;
    image: string;
    url: string;
    duration?: string;
}

const REGION_URLS: Record<string, string> = {
    'global': 'https://music.apple.com/us/playlist/top-100-global/pl.d25f5d1181894928af76c85c967f8f31',
    'us': 'https://music.apple.com/us/playlist/top-100-usa/pl.606afcbb70264d2eb2b51d8dbcfa6a12',
    'vn': 'https://music.apple.com/us/playlist/top-100-vietnam/pl.550110ec6feb4ae0aff364bcde6d1372',
    'kr': 'https://music.apple.com/us/playlist/top-100-south-korea/pl.d3d10c32fbc540b38e266367dc8cb00c',
    'jp': 'https://music.apple.com/us/playlist/top-100-japan/pl.043a2c9876114d95a4659988497567be',
    'gb': 'https://music.apple.com/us/playlist/top-100-uk/pl.c2273b7e89b44121b3093f67228918e7',
    'au': 'https://music.apple.com/us/playlist/top-100-australia/pl.18be1cf04dfd4ffb9b6b0453e8fae8f1',
};

const REGION_CODES: Record<string, string> = {
    'global': 'US',
    'us': 'US',
    'vn': 'VN',
    'kr': 'KR',
    'jp': 'JP',
    'gb': 'GB',
    'au': 'AU',
};

async function fetchAppleMusicPage(url: string): Promise<string> {
    const response = await fetch(url, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        },
        next: { revalidate: 43200 }
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch Apple Music page: ${response.status} ${response.statusText}`);
    }

    return response.text();
}

async function fetchTunesMetadata(ids: string[], country: string): Promise<Record<string, any>> {
    if (ids.length === 0) return {};

    // iTunes Lookup API limits (usually ~50-100 per call safe)
    const CHUNK_SIZE = 50;
    const chunks = [];
    for (let i = 0; i < ids.length; i += CHUNK_SIZE) {
        chunks.push(ids.slice(i, i + CHUNK_SIZE));
    }

    const metadataMap: Record<string, any> = {};

    try {
        const results = await Promise.all(chunks.map(async chunk => {
            const idList = chunk.join(',');
            const apiUrl = `https://itunes.apple.com/lookup?id=${idList}&country=${country}`;
            const res = await fetch(apiUrl);
            if (!res.ok) return [];
            const data = await res.json();
            return data.results || [];
        }));

        results.flat().forEach((item: any) => {
            if (item.trackId) {
                metadataMap[item.trackId.toString()] = item;
            }
        });
    } catch (e) {
        console.error('Error fetching iTunes metadata:', e);
    }

    return metadataMap;
}

export async function scrapeAppleMusicPlaylist(region: string): Promise<AppleMusicTrack[]> {
    const url = REGION_URLS[region.toLowerCase()] || REGION_URLS['global'];
    const countryCode = REGION_CODES[region.toLowerCase()] || 'US';

    try {
        const html = await fetchAppleMusicPage(url);
        const $ = cheerio.load(html);

        const jsonLdScript = $('script[type="application/ld+json"][id="schema:music-playlist"]');

        if (jsonLdScript.length > 0) {
            try {
                const data = JSON.parse(jsonLdScript.html() || '{}');
                if (data.track && Array.isArray(data.track)) {
                    // 1. Extract IDs from JSON-LD
                    // JSON-LD urls are like "https://music.apple.com/us/song/slug/123456789"
                    const trackIds: string[] = [];
                    const tracksWithIds = data.track.map((track: any) => {
                        let id = '';
                        if (track.url) {
                            const match = track.url.match(/\/(\d+)(\?|$)/);
                            if (match) id = match[1];
                        }
                        if (id) trackIds.push(id);
                        return { ...track, _extractedId: id };
                    });

                    // 2. Fetch Metadata from iTunes API
                    const metadata = await fetchTunesMetadata(trackIds, countryCode);

                    // 3. Merge and Return
                    return tracksWithIds.map((track: any, index: number) => {
                        const id = track._extractedId;
                        const meta = metadata[id];

                        // Prefer Metadata from iTunes API (has Artist!), fallback to JSON-LD
                        const title = meta?.trackName || track.name;
                        const artist = meta?.artistName || 'Unknown Artist'; // JSON-LD lacked this
                        const album = meta?.collectionName || track.inAlbum?.name || '';
                        let image = meta?.artworkUrl100 || track.image;

                        // Upscale iTunes image (default 100x100 is too small for UI)
                        if (image && image.includes('100x100bb')) {
                            image = image.replace('100x100bb', '600x600bb');
                        }

                        const previewUrl = meta?.previewUrl || '';
                        const durationMillis = meta?.trackTimeMillis;
                        let duration = track.duration; // Use PT format from JSON-LD or format millis

                        // Simple duration formatting if needed, but keeping ISO string is often fine if frontend handles it.
                        // If frontend expects formatted "MM:SS", we might need to convert.
                        // The interface says string. Let's keep JSON-LD duration if standard.

                        return {
                            rank: index + 1,
                            id: id || `apple-${index}`,
                            title: title,
                            artist: artist,
                            album: album,
                            image: image || '/placeholder-music.png',
                            url: track.url || meta?.trackViewUrl || '',
                            duration: duration,
                        };
                    });
                }
            } catch (e) {
                console.error('Failed to parse Apple Music JSON-LD:', e);
            }
        }

        // Strategy 2: Fallback (Legacy)
        // Kept empty or minimal as the JSON-LD + API strategy is superior.
        throw new Error('No tracks found via JSON-LD strategy');

    } catch (error) {
        console.error(`Error scraping Apple Music [${region}]:`, error);
        return [];
    }
}

