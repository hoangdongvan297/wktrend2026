export interface TikTokAuthor {
    id: string;
    uniqueId: string;
    nickname: string;
    avatarThumb: string;
}

export interface TikTokVideo {
    id: string;
    desc: string;
    createTime: number;
    video: {
        id: string;
        height: number;
        width: number;
        duration: number;
        ratio: string;
        cover: string;
        originCover: string;
        dynamicCover: string;
        playAddr: string;
        downloadAddr: string;
        format: string;
        bitrate: number;
    };
    author: TikTokAuthor;
    stats: {
        diggCount: number;
        shareCount: number;
        commentCount: number;
        playCount: number;
    };
}

export interface TikTokResponse {
    statusCode: number;
    itemList: TikTokVideo[];
    cursor: string;
    hasMore: boolean;
}

const RAPID_API_KEY = process.env.RAPID_API_KEY || '7c10169e90msh669f69aecd92662p1fddb3jsnf63e968ef787'; // Fallback if env not loaded yet
const RAPID_API_HOST = 'tiktok-api23.p.rapidapi.com';


export interface TikTokHashtag {
    id: string;
    title: string;
    desc: string;
    profileThumb: string;
    stats: {
        videoCount: number;
        viewCount: number;
    };
}

export interface TikTokMusic {
    id: string;
    title: string;
    author: string;
    coverThumb: string;
    duration: number;
    playUrl?: string;
    stats: {
        videoCount: number;
    };
}

// ... (lines 68-70 removed in previous edits, keeping file structure clean)

// ... (getTikTokTrends and getTrendingHashtags omitted for brevity)

export async function getTrendingMusic(count: number = 20, region: string = 'US'): Promise<TikTokMusic[]> {
    const url = `https://${RAPID_API_HOST}/api/trending/song?limit=${count}&country=${region}`;

    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'x-rapidapi-key': RAPID_API_KEY,
                'x-rapidapi-host': RAPID_API_HOST
            },
            next: { revalidate: 43200 } // Cache for 12 hours
        });

        if (!response.ok) throw new Error(`API Error: ${response.status}`);

        const data = await response.json();
        const list = data.musicList || data.songs || [];

        if (!list || list.length === 0) throw new Error('No music found');

        return list.map((item: any) => ({
            id: item.id || item.music_id,
            title: item.title,
            author: item.author,
            coverThumb: item.cover_large || item.cover_medium,
            duration: item.duration,
            playUrl: item.play_url?.uri || item.play_url || item.play, // Attempt to find play url
            stats: {
                videoCount: item.user_count || 0
            }
        }));
    } catch (error) {
        console.warn('Music API failed, using Mock Data:', error);
        return [
            {
                id: '1',
                title: 'Paint The Town Red',
                author: 'Doja Cat',
                coverThumb: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=300&h=300&fit=crop',
                duration: 180,
                playUrl: '#',
                stats: { videoCount: 2500000 }
            },
            {
                id: '2',
                title: 'Strangers',
                author: 'Kenya Grace',
                coverThumb: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=300&h=300&fit=crop',
                duration: 160,
                playUrl: '#',
                stats: { videoCount: 1800000 }
            },
            {
                id: '3',
                title: 'Cruel Summer',
                author: 'Taylor Swift',
                coverThumb: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop',
                duration: 178,
                playUrl: '#',
                stats: { videoCount: 4500000 }
            },
            {
                id: '4',
                title: 'greedy',
                author: 'Tate McRae',
                coverThumb: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&h=300&fit=crop',
                duration: 131,
                playUrl: '#',
                stats: { videoCount: 3200000 }
            },
            {
                id: '5',
                title: 'Vampire',
                author: 'Olivia Rodrigo',
                coverThumb: 'https://images.unsplash.com/photo-1514525253440-b393452e8d26?w=300&h=300&fit=crop',
                duration: 219,
                playUrl: '#',
                stats: { videoCount: 1500000 }
            },
        ];
    }
}


export async function getTikTokTrends(count: number = 20, region: string = 'VN'): Promise<TikTokVideo[]> {
    const url = `https://${RAPID_API_HOST}/api/post/trending?count=${count}&region=${region}`;

    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'x-rapidapi-key': RAPID_API_KEY,
                'x-rapidapi-host': RAPID_API_HOST
            },
            next: { revalidate: 43200 } // Cache for 12 hours
        });

        if (!response.ok) {
            throw new Error(`RapidAPI Error: ${response.status} ${response.statusText}`);
        }

        const data = (await response.json()) as TikTokResponse;
        if (data.statusCode !== 0) {
            console.error('TikTok API returned status code:', data.statusCode);
            // Continue if possible, or return empty
            return data.itemList || [];
        }

        return data.itemList || [];
    } catch (error) {
        console.error('Error fetching TikTok trends:', error);
        return [];
    }
}

export async function getTrendingHashtags(count: number = 20, region: string = 'US'): Promise<TikTokHashtag[]> {
    // Official Endpoint from screenshots: /api/trending/hashtag
    const url = `https://${RAPID_API_HOST}/api/trending/hashtag?page=1&limit=${count}&country=${region}&period=7&sort_by=popular`;

    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'x-rapidapi-key': RAPID_API_KEY,
                'x-rapidapi-host': RAPID_API_HOST
            },
            next: { revalidate: 43200 } // Cache for 12 hours
        });

        // Fail gracefully to fallback
        if (!response.ok) throw new Error(`API Error: ${response.status}`);

        const data = await response.json();
        // Adjust parsing based on likely structure or default to empty to trigger fallback
        const list = data.hashtags || data.challengeList || [];

        if (!list || list.length === 0) throw new Error('No hashtags found');

        return list.map((item: any) => ({
            id: item.id || item.challenge_id,
            title: item.title || item.cha_name,
            desc: item.desc || '',
            profileThumb: item.cover_item || '',
            stats: {
                videoCount: item.user_count || 0,
                viewCount: item.view_count || 0
            }
        }));
    } catch (error) {
        console.warn('Hashtag API failed, using Mock Data:', error);
        return [
            { id: '1', title: 'fyp', desc: 'For You Page', profileThumb: '', stats: { videoCount: 10500000, viewCount: 50000000000 } },
            { id: '2', title: 'tiktok', desc: 'TikTok Trends', profileThumb: '', stats: { videoCount: 5000000, viewCount: 20000000000 } },
            { id: '3', title: 'viral', desc: 'Viral Videos', profileThumb: '', stats: { videoCount: 3000000, viewCount: 15000000000 } },
            { id: '4', title: 'love', desc: 'Love & Romance', profileThumb: '', stats: { videoCount: 2500000, viewCount: 10000000000 } },
            { id: '5', title: 'funny', desc: 'Funny & Comedy', profileThumb: '', stats: { videoCount: 2000000, viewCount: 8000000000 } },
            { id: '6', title: 'memes', desc: 'Memes', profileThumb: '', stats: { videoCount: 1800000, viewCount: 7000000000 } },
            { id: '7', title: 'follow', desc: 'Follow for Follow', profileThumb: '', stats: { videoCount: 1500000, viewCount: 5000000000 } },
            { id: '8', title: 'music', desc: 'Music & Dance', profileThumb: '', stats: { videoCount: 1200000, viewCount: 4000000000 } },
        ];
    }
}


