
const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined in .env.local');
    process.exit(1);
}

const ApiKeySchema = new mongoose.Schema({
    key: String,
    provider: String,
    isActive: Boolean,
});

const ApiKey = mongoose.models.ApiKey || mongoose.model('ApiKey', ApiKeySchema);

async function cleanup() {
    try {
        console.log('⏳ Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Remove keys with provider: "youtube" that start with "tiktok_" or "spotify_"
        const query = {
            provider: 'youtube',
            $or: [
                { key: { $regex: /^tiktok_/ } },
                { key: { $regex: /^spotify_/ } }
            ]
        };

        const invalidKeys = await ApiKey.find(query);
        console.log(`🔍 Found ${invalidKeys.length} invalid keys to remove.`);

        if (invalidKeys.length > 0) {
            const result = await ApiKey.deleteMany(query);
            console.log(`✅ Successfully deleted ${result.deletedCount} invalid keys.`);
        } else {
            console.log('ℹ️ No invalid keys found.');
        }

    } catch (error) {
        console.error('❌ Error during cleanup:', error);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 MongoDB connection closed.');
    }
}

cleanup();
