
import { getYouTubeAPI } from './lib/youtube-api';
import fs from 'fs';
import path from 'path';

// Load env validation
const envPath = path.join(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
    const envConfig = fs.readFileSync(envPath, 'utf8');
    envConfig.split('\n').forEach(line => {
        const [key, value] = line.split('=');
        if (key && value) {
            process.env[key.trim()] = value.trim().replace(/^["']|["']$/g, ''); // Remove quotes
        }
    });
}

async function testSearch() {
    console.log('Testing YouTube Search API...');

    try {
        const api = getYouTubeAPI();

        const query = 'music';
        const regionCode = 'VN'; // Test VN as it caused issues
        const categoryId = '10';

        // Calculate date 30 days ago
        const date = new Date();
        date.setDate(date.getDate() - 30);
        const publishedAfter = date.toISOString();

        console.log(`Calling searchVideos...`);
        const results = await api.searchVideos(query, 100, regionCode, categoryId, publishedAfter);

        console.log(`Success Search! Found ${results.length} videos.`);

        if (results.length > 0) {
            console.log('First video title:', results[0].snippet?.title);

            const videoIds = results.map(item => item.id?.videoId).filter(Boolean) as string[];
            console.log(`Fetching details for ${videoIds.length} videos...`);

            if (videoIds.length > 0) {
                try {
                    const details = await api.getVideoDetails(videoIds);
                    console.log(`Success Details! Got ${details.length} videos.`);
                    if (details.length > 0) {
                        console.log('First detail title:', details[0].snippet?.title);
                    }
                } catch (dErr: any) {
                    console.error('Error in Details:', dErr.message);
                }
            }
        }
    } catch (error: any) {
        console.error('Error in Search:', error.message);
        if (error.response) {
            console.error('Status:', error.response.status);
            try {
                console.error('Reason:', JSON.stringify(error.response.data?.error?.errors, null, 2));
            } catch (e) {
                console.error('Reason Raw:', error.response.data);
            }
        }
    }
}

testSearch();
