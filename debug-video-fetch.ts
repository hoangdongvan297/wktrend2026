/**
 * Debug Video Fetching
 * Test if we can fetch trending videos
 */

import { getTrendingVideosAction } from './app/actions/video-actions';

async function debugVideoFetching() {
    console.log('🔍 Testing Video Fetching...\n');

    try {
        console.log('📺 Fetching trending videos for US...');

        const { videos, error } = await getTrendingVideosAction('US', '0');

        if (error) {
            console.error('❌ Error fetching videos:', error);
            console.error('\n💡 Possible causes:');
            console.error('   - YouTube API key not configured');
            console.error('   - YouTube API key invalid or expired');
            console.error('   - YouTube API quota exceeded');
            console.error('   - Network connectivity issues\n');
            process.exit(1);
        }

        if (!videos || videos.length === 0) {
            console.error('❌ No videos returned');
            console.error('   This might indicate an API issue or empty response\n');
            process.exit(1);
        }

        console.log('✅ Successfully fetched', videos.length, 'videos\n');
        console.log('📊 Sample video data:');
        console.log('   Title:', videos[0]?.snippet?.title);
        console.log('   Channel:', videos[0]?.snippet?.channelTitle);
        console.log('   Views:', videos[0]?.statistics?.viewCount);
        console.log('   Video ID:', typeof videos[0]?.id === 'string' ? videos[0].id : videos[0]?.id?.videoId);

        console.log('\n🎉 Video fetching works correctly!');
        console.log('   You can proceed with article generation.\n');

        process.exit(0);
    } catch (error: any) {
        console.error('❌ Test failed:', error.message);
        console.error('\nFull error:', error);
        process.exit(1);
    }
}

debugVideoFetching();
