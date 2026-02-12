import dbConnect from './lib/db/mongodb';
import APIKey from './models/APIKey';

async function cleanupKeys() {
    try {
        await dbConnect();
        console.log('🔌 Connected to MongoDB');

        // Delete keys with provider: "youtube" that start with "tiktok_" or "spotify_"
        const result = await APIKey.deleteMany({
            provider: 'youtube',
            $or: [
                { key: { $regex: /^tiktok_/ } },
                { key: { $regex: /^spotify_/ } }
            ]
        });

        console.log(`✅ Cleanup complete. Deleted ${result.deletedCount} invalid YouTube keys.`);
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during cleanup:', error);
        process.exit(1);
    }
}

cleanupKeys();
