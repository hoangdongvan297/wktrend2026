
import { getYouTubeAPI } from './lib/youtube-api';

async function checkUS() {
    const api = getYouTubeAPI();
    const date = new Date();
    date.setDate(date.getDate() - 30);
    const publishedAfter = date.toISOString();

    console.log('--- US MUSIC CHECK ---');
    try {
        const videos = await api.searchVideos('music', 50, 'US', '10', publishedAfter);
        console.log(`Results for US: ${videos.length}`);
        if (videos.length > 0) {
            console.log('Top result:', videos[0].snippet?.title);
        }
    } catch (e: any) {
        console.error('Error:', e.message);
    }
}

checkUS();
