
import dbConnect from './lib/db/mongodb';
import APIKey from './models/APIKey';

async function cleanupKeys() {
    await dbConnect();
    console.log('--- STARTING API KEY CLEANUP ---');

    // Find keys with provider 'youtube' but having 'spotify' or 'tiktok' in their key string or name
    // Based on previous inspection, name usually clarifies intent
    const invalidKeys = await APIKey.find({
        provider: 'youtube',
        $or: [
            { name: /spotify/i },
            { name: /tiktok/i },
            { key: /^spotify_/ },
            { key: /^tiktok_/ }
        ]
    });

    console.log(`Found ${invalidKeys.length} invalid YouTube keys.`);

    for (const key of invalidKeys) {
        console.log(`🗑️ Deleting key: ${key.name} (${key._id})`);
        await APIKey.findByIdAndDelete(key._id);
    }

    console.log('✅ Cleanup finished.');
}

cleanupKeys().then(() => process.exit(0)).catch(console.error);
